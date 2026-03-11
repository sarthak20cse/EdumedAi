import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Mic, X, Loader2, MicOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getAutocompleteSuggestions } from "@/data/medicines";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

interface SearchBarProps {
  size?: "large" | "normal";
  initialQuery?: string;
}

const SearchBar = ({ size = "normal", initialQuery = "" }: SearchBarProps) => {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const { t, language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (query.length >= 2) {
      setSuggestions(getAutocompleteSuggestions(query));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const checkSearchLimit = async () => {
    const token = localStorage.getItem("token");
    if (!token) return true;

    try {
      const resp = await fetch("/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.search_count >= data.max_searches) {
          toast.error("Search limit reached. Please top up to continue.");
          return false;
        }
      }
    } catch (err) {
      console.error("Error checking limit:", err);
    }
    return true;
  };

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (q.trim()) {
      const canSearch = await checkSearchLimit();
      if (!canSearch) return;

      setShowSuggestions(false);
      navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    }
  };

  const startRecording = async () => {
    try {
      const canSearch = await checkSearchLimit();
      if (!canSearch) return;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleTranscription(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsListening(true);
      toast.info(t('listening') || "Listening...");
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast.error("Microphone access denied or not supported.");
      setIsListening(false);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscription = async (blob: Blob) => {
    const formData = new FormData();
    formData.append('file', blob, 'audio.webm');

    try {
      const response = await fetch('/api/audio/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Transcription failed');

      const data = await response.json();
      const transcript = data.text;
      
      if (transcript) {
        setQuery(transcript);
        toast.success("Voice recognized!");
        setTimeout(() => handleSearch(transcript), 800);
      }
    } catch (err) {
      console.error("Transcription error:", err);
      toast.error("Could not process audio. Please try again.");
    } finally {
      setIsListening(false);
    }
  };

  const toggleVoiceSearch = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const isLarge = size === "large";

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className={`flex items-center bg-card border-2 border-border rounded-2xl shadow-card transition-all duration-300 focus-within:border-primary focus-within:shadow-elevated ${isLarge ? "px-6 py-4" : "px-4 py-3"}`}>
        <Search className={`text-muted-foreground flex-shrink-0 ${isLarge ? "w-6 h-6" : "w-5 h-5"}`} />
        <input
          ref={inputRef}
          type="text"
          placeholder={isListening ? (t('listening') || "Listening...") : t('searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          className={`flex-1 bg-transparent border-none outline-none font-body text-foreground placeholder:text-muted-foreground ml-3 ${isLarge ? "text-lg" : "text-base"}`}
        />
        {query && !isListening && (
          <button onClick={() => setQuery("")} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
        
        <button 
          onClick={toggleVoiceSearch}
          className={`p-2 ml-1 transition-all rounded-full ${isListening ? "text-primary bg-primary/10 animate-pulse scale-110" : "text-muted-foreground hover:text-primary hover:bg-secondary"}`} 
          title={isRecording ? "Stop listening" : "Voice search"}
        >
          {isListening ? (
            isRecording ? <Mic className={isLarge ? "w-6 h-6" : "w-5 h-5"} /> : <Loader2 className={`animate-spin ${isLarge ? "w-6 h-6" : "w-5 h-5"}`} />
          ) : (
            <Mic className={isLarge ? "w-6 h-6" : "w-5 h-5"} />
          )}
        </button>

        <button
          onClick={() => handleSearch()}
          className={`ml-2 bg-primary text-primary-foreground font-heading font-semibold rounded-xl transition-all hover:opacity-90 active:scale-95 ${isLarge ? "px-6 py-2.5 text-base" : "px-4 py-2 text-sm"}`}
        >
          {t('search')}
        </button>
      </div>

      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && !isListening && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-elevated z-50 overflow-hidden"
          >
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => { setQuery(s); handleSearch(s); }}
                className="w-full text-left px-5 py-3 hover:bg-secondary transition-colors flex items-center gap-3 text-foreground"
              >
                <Search className="w-4 h-4 text-muted-foreground" />
                <span className="font-body">{s}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
