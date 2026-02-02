import httpx
from bs4 import BeautifulSoup
import asyncio
from datetime import datetime, timedelta
from typing import List
from .models import Article

async def fetch_page(client: httpx.AsyncClient, url: str):
    try:
        response = await client.get(url, timeout=10.0)
        if response.status_code == 200:
            return response.text
        return None
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None

def parse_articles(html: str, date_str: str) -> List[Article]:
    if not html:
        return []
    
    soup = BeautifulSoup(html, "html.parser")
    articles = []
    
    # Resmi Gazete usually has links to htm/pdf in 'a' tags
    # We look for links containing '/eskiler/' which is the pattern for old gazettes
    links = soup.find_all("a", href=True)
    
    for link in links:
        href = link.get("href")
        title = link.get_text(strip=True)
        
        # Filter for actual article links
        # Usually they look like /eskiler/2024/02/20240201-1.htm or similar
        if "/eskiler/" in href and title and len(title) > 5:
            # Check if it's not a generic link like "Mükerrer" or "İndir"
            if any(x in title.lower() for x in ["resmî gazete", "fihrist", "yazdır"]):
                continue
            
            full_url = href
            if not href.startswith("http"):
                if not href.startswith("/"):
                    full_url = f"https://www.resmigazete.gov.tr/{href}"
                else:
                    full_url = f"https://www.resmigazete.gov.tr{href}"
            
            articles.append(Article(
                title=title,
                link=full_url,
                date=date_str,
                metadata={"date": date_str}
            ))
            
    return articles

async def scrape_range(start_date: str, end_date: str) -> List[Article]:
    start = datetime.strptime(start_date, "%d.%m.%Y")
    end = datetime.strptime(end_date, "%d.%m.%Y")
    
    all_articles = []
    async with httpx.AsyncClient(headers={"User-Agent": "Mozilla/5.0"}) as client:
        current = start
        while current <= end:
            date_str = current.strftime("%d.%m.%Y")
            url = f"https://www.resmigazete.gov.tr/{date_str}"
            print(f"Scraping {url}...")
            
            html = await fetch_page(client, url)
            day_articles = parse_articles(html, date_str)
            all_articles.extend(day_articles)
            
            current += timedelta(days=1)
            # Add a small delay to be polite
            await asyncio.sleep(0.5)
            
    # Remove duplicates based on link
    unique_articles = {a.link: a for a in all_articles}.values()
    return list(unique_articles)
