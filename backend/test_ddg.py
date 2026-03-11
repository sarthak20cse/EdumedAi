import asyncio
from duckduckgo_search import DDGS

async def test_search():
    query = "paracetamol medicine information"
    print(f"Searching for: {query}")
    for backend in ["lite", "api"]:
        print(f"Trying backend: {backend}")
        try:
            with DDGS() as ddgs:
                results = list(ddgs.text(query, max_results=5, backend=backend))
                print(f"Found {len(results)} results")
                for r in results:
                    print(f"URL: {r.get('href')}")
        except Exception as e:
            print(f"Backend {backend} failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_search())
