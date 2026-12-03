"""
Scraper Service — Fast multi-strategy web scraper.
Uses Wikipedia Search API with smart keyword expansion.
Optimized for speed with unified requests, pageimages, and short timeouts.
"""

import requests
from bs4 import BeautifulSoup
import re

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}

TIMEOUT = 3.5  # Balanced timeout for reliability and speed


def scrape_keyword(keyword):
    """
    Main entry — fetches content and images.
    Optimized to reduce Wikipedia API roundtrips and fetch pageimages.
    """
    keyword = keyword.strip()
    if not keyword:
        return {"content": "", "images": []}

    print(f"\n{'='*50}")
    print(f"SCRAPING: '{keyword}'")
    print(f"{'='*50}")

    api_url = "https://en.wikipedia.org/w/api.php"
    title = None
    
    # 1. Search Wikipedia for best article title
    title = _search_wiki_title(keyword)
    
    # If not found, try alternates
    if not title:
        alternates = _expand_keyword(keyword)
        for alt in alternates[:2]:
            title = _search_wiki_title(alt)
            if title:
                break
                
    content = ""
    images = []

    if title:
        print(f"  -> Found article: '{title}'")
        # 2. Fetch extract, images list, and pageimage thumbnail in ONE API call for speed
        try:
            resp = requests.get(
                api_url,
                params={
                    "action": "query",
                    "titles": title,
                    "prop": "extracts|images|pageimages",
                    "explaintext": True,
                    "exlimit": 1,
                    "imlimit": 10,
                    "pithumbsize": 600,  # High-quality thumbnail (600px width)
                    "format": "json",
                },
                headers=HEADERS,
                timeout=TIMEOUT,
            )
            if resp.status_code == 200:
                pages = resp.json().get("query", {}).get("pages", {})
                for page_id, page in pages.items():
                    if page_id != "-1":
                        # Extract content
                        raw_text = page.get("extract", "")
                        if raw_text:
                            content = _clean_wiki_text(raw_text)[:8000]
                        
                        # Gather pageimage thumbnail if available (extremely fast, doesn't need separate roundtrip)
                        thumbnail = page.get("thumbnail", {})
                        if thumbnail and thumbnail.get("source"):
                            images.append(thumbnail.get("source"))
                            
                        # Gather other image titles to resolve in batch
                        image_titles = []
                        for img in page.get("images", []):
                            img_title = img.get("title", "")
                            lower = img_title.lower()
                            if any(ext in lower for ext in [".jpg", ".jpeg", ".png", ".gif"]):
                                if not any(skip in lower for skip in [
                                    "icon", "logo", "flag", "symbol", "commons-logo",
                                    "wiki", "edit-", "ambox", "lock-", "question_book",
                                    "text-", "crystal", "folder", "padlock", "disambig",
                                    "stub", "merge", "globe", "portal", "gnome",
                                ]):
                                    image_titles.append(img_title)
                        
                        # 3. Resolve actual URLs for the image titles in one batch request
                        if image_titles:
                            resolved_urls = _resolve_image_urls(image_titles[:5])
                            for url in resolved_urls:
                                if url not in images:
                                    images.append(url)
        except Exception as e:
            print(f"  Error in Wikipedia fetch details: {e}")

    # 4. Fallback to DuckDuckGo if no content found
    if not content or len(content.strip()) < 100:
        print("  -> Fallback: DuckDuckGo Instant Answer")
        content = _duckduckgo_instant(keyword)

    print(f"  Done. Content length: {len(content)}, Images found: {len(images)}")
    return {"content": content, "images": images[:4]}


def _search_wiki_title(keyword):
    """Search Wikipedia and return the title of the top matching article."""
    try:
        api_url = "https://en.wikipedia.org/w/api.php"
        resp = requests.get(
            api_url,
            params={
                "action": "query",
                "list": "search",
                "srsearch": keyword,
                "srlimit": 1,
                "format": "json",
            },
            headers=HEADERS,
            timeout=TIMEOUT,
        )
        if resp.status_code == 200:
            results = resp.json().get("query", {}).get("search", [])
            if results:
                return results[0]["title"]
    except Exception as e:
        print(f"  Wiki search error for '{keyword}': {e}")
    return None


def _resolve_image_urls(image_titles):
    """Batch resolve image URLs for a list of Wikipedia file titles."""
    try:
        api_url = "https://en.wikipedia.org/w/api.php"
        titles_str = "|".join(image_titles)
        resp = requests.get(
            api_url,
            params={
                "action": "query",
                "titles": titles_str,
                "prop": "imageinfo",
                "iiprop": "url|size",
                "format": "json",
            },
            headers=HEADERS,
            timeout=TIMEOUT,
        )
        if resp.status_code == 200:
            image_urls = []
            pages = resp.json().get("query", {}).get("pages", {})
            for page in pages.values():
                info = page.get("imageinfo", [{}])
                if info:
                    url = info[0].get("url", "")
                    width = info[0].get("width", 0)
                    if url and width > 150:  # Skip tiny icons/images
                        image_urls.append(url)
            return image_urls
    except Exception as e:
        print(f"  Wiki image resolve error: {e}")
    return []


def _expand_keyword(keyword):
    """
    Generate alternate search terms from abbreviations/short queries.
    """
    kw = keyword.lower().strip()
    alternates = []

    # Common abbreviations
    abbrev_map = {
        "cm": "Chief Minister",
        "pm": "Prime Minister",
        "mp": "Member of Parliament",
        "mla": "Member of Legislative Assembly",
        "ceo": "Chief Executive Officer",
        "ai": "Artificial Intelligence",
        "ml": "Machine Learning",
        "dl": "Deep Learning",
        "nlp": "Natural Language Processing",
        "iot": "Internet of Things",
        "usa": "United States of America",
        "uk": "United Kingdom",
        "uae": "United Arab Emirates",
        "gdp": "Gross Domestic Product",
        "ips": "Indian Police Service",
        "ias": "Indian Administrative Service",
        "iit": "Indian Institute of Technology",
        "nit": "National Institute of Technology",
    }

    # Replace abbreviations
    words = kw.split()
    expanded_words = []
    changed = False
    for w in words:
        if w in abbrev_map:
            expanded_words.append(abbrev_map[w])
            changed = True
        elif w == "of":
            expanded_words.append(w)
        else:
            expanded_words.append(w)

    if changed:
        alternates.append(" ".join(expanded_words))

    # Try adding context words
    context_additions = [
        f"{keyword} Wikipedia",
        f"{keyword} history",
        f"about {keyword}",
    ]

    # For "X of Y" patterns, try "Y X"
    of_match = re.match(r'(.+)\s+of\s+(.+)', kw, re.IGNORECASE)
    if of_match:
        alternates.append(f"{of_match.group(2)} {of_match.group(1)}")

    alternates.extend(context_additions)

    # Remove duplicates and original
    seen = {kw}
    unique = []
    for alt in alternates:
        alt_lower = alt.lower()
        if alt_lower not in seen:
            seen.add(alt_lower)
            unique.append(alt)

    return unique[:5]  # Max 5 alternates


def _clean_wiki_text(text):
    """Clean up Wikipedia extract text."""
    # Remove section headers that are just "== Title =="
    text = re.sub(r'={2,}\s*[^=]+\s*={2,}', '\n', text)
    # Remove excessive newlines
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Remove empty parentheses
    text = re.sub(r'\(\s*\)', '', text)
    return text.strip()


def _duckduckgo_instant(keyword):
    """DuckDuckGo Instant Answer API — fast and reliable."""
    try:
        resp = requests.get(
            "https://api.duckduckgo.com/",
            params={
                "q": keyword,
                "format": "json",
                "no_html": 1,
                "skip_disambig": 1,
            },
            headers=HEADERS,
            timeout=TIMEOUT,
        )

        if resp.status_code != 200:
            return ""

        data = resp.json()
        parts = []

        abstract = data.get("AbstractText", "")
        if abstract:
            parts.append(abstract)

        for topic in data.get("RelatedTopics", [])[:10]:
            text = topic.get("Text", "")
            if text and len(text) > 30:
                parts.append(text)

        definition = data.get("Definition", "")
        if definition:
            parts.append("Definition: " + definition)

        content = "\n\n".join(parts)
        return content[:8000] if content else ""

    except Exception as e:
        print(f"  DuckDuckGo error: {e}")
        return ""