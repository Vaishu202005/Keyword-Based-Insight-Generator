"""
AI Service — Local NLP-based insight generation.
Each model produces a unique, detailed analysis style from scraped content.
No external API keys required.
"""

import re
from collections import Counter


def generate_insights(content, model):
    """Generate AI-style insights from scraped content."""

    if not content or len(content.strip()) < 50:
        return "Not enough content was found to generate meaningful insights."

    clean = _clean_text(content)
    sentences = _split_sentences(clean)
    words = clean.lower().split()

    if model == "Gemini":
        return _gemini_style(clean, sentences, words)
    elif model == "OpenAI":
        return _openai_style(clean, sentences, words)
    elif model == "Grok":
        return _grok_style(clean, sentences, words)
    elif model == "Claude":
        return _claude_style(clean, sentences, words)
    elif model == "Ollama":
        return _ollama_style(clean, sentences, words)

    return _gemini_style(clean, sentences, words)


# ============================================
# HELPERS
# ============================================

def _clean_text(text):
    text = re.sub(r'\[.*?\]', '', text)
    text = re.sub(r'---\s*.+?\s*---', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def _split_sentences(text):
    sentences = re.split(r'(?<=[.!?])\s+', text)
    return [s.strip() for s in sentences if len(s.strip()) > 25]


def _get_key_phrases(words, top_n=10):
    stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to',
        'for', 'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were',
        'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
        'will', 'would', 'could', 'should', 'may', 'might', 'can', 'shall',
        'it', 'its', 'this', 'that', 'these', 'those', 'he', 'she', 'they',
        'we', 'you', 'i', 'me', 'my', 'your', 'his', 'her', 'our', 'their',
        'not', 'no', 'nor', 'so', 'as', 'if', 'than', 'too', 'very', 'also',
        'just', 'about', 'such', 'into', 'over', 'after', 'before', 'between',
        'each', 'which', 'who', 'whom', 'what', 'when', 'where', 'how', 'all',
        'both', 'more', 'most', 'other', 'some', 'any', 'only', 'own', 'same',
        'then', 'there', 'here', 'now', 'up', 'out', 'one', 'two', 'new',
        'first', 'well', 'way', 'use', 'used', 'using', 'many', 'much',
        'make', 'like', 'time', 'long', 'get', 'come', 'made', 'part',
        'however', 'also', 'known', 'since', 'based', 'including', 'several',
        'during', 'under', 'while', 'became', 'later', 'through', 'called',
        'among', 'still', 'often', 'early', 'until', 'within',
    }
    filtered = [w for w in words if len(w) > 3 and w.isalpha() and w not in stop_words]
    return [word for word, _ in Counter(filtered).most_common(top_n)]


def _extract_years(text):
    return sorted(set(re.findall(r'\b(1[5-9]\d{2}|20[0-2]\d)\b', text)))[:8]


def _extract_named_entities(text):
    entities = re.findall(r'[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+', text)
    unique = list(dict.fromkeys(entities))
    return [e for e in unique if len(e) > 4][:12]


def _get_top_sentences(sentences, n=5):
    scored = []
    for s in sentences:
        wc = len(s.split())
        has_num = bool(re.search(r'\d', s))
        has_name = bool(re.search(r'[A-Z][a-z]+', s))
        score = wc + (10 if has_num else 0) + (5 if has_name else 0)
        scored.append((score, s))
    scored.sort(reverse=True)
    return [s for _, s in scored[:n]]


def _get_sentences_about(sentences, topic):
    return [s for s in sentences if topic.lower() in s.lower()][:3]


def _word_count_label(count):
    if count > 1000:
        return "Very Comprehensive"
    if count > 500:
        return "Comprehensive"
    if count > 200:
        return "Moderate"
    return "Brief"


# ============================================
# MODEL STYLES
# ============================================

def _gemini_style(text, sentences, words):
    """Gemini: Structured, organized breakdown with categories."""

    key_phrases = _get_key_phrases(words)
    years = _extract_years(text)
    entities = _extract_named_entities(text)
    top = _get_top_sentences(sentences, 5)

    out = "📊 GEMINI — STRUCTURED ANALYSIS\n"
    out += "═" * 45 + "\n\n"

    # Overview
    out += "▸ OVERVIEW\n\n"
    if len(top) >= 1:
        out += f"  {top[0]}\n\n"
    if len(top) >= 2:
        out += f"  {top[1]}\n\n"

    # Key Topics with context
    out += "▸ KEY TOPICS IDENTIFIED\n\n"
    for i, phrase in enumerate(key_phrases[:8], 1):
        count = words.count(phrase)
        related = _get_sentences_about(sentences, phrase)
        out += f"  {i}. {phrase.title()} (×{count})"
        if related:
            snippet = related[0][:120]
            out += f"\n     → {snippet}..."
        out += "\n\n"

    # Notable People & Places
    if entities:
        out += "▸ NOTABLE NAMES & PLACES\n\n"
        for e in entities[:8]:
            out += f"  • {e}\n"
        out += "\n"

    # Key Facts
    if len(top) > 2:
        out += "▸ KEY FACTS\n\n"
        for s in top[2:5]:
            out += f"  ✦ {s[:250]}\n\n"

    # Timeline
    if years:
        out += "▸ HISTORICAL TIMELINE\n\n"
        for y in years:
            ctx = _get_sentences_about(sentences, y)
            if ctx:
                out += f"  📅 {y} — {ctx[0][:150]}\n"
            else:
                out += f"  📅 {y}\n"
        out += "\n"

    # Stats
    out += "▸ ANALYSIS METRICS\n\n"
    out += f"  • Content depth: {_word_count_label(len(words))} ({len(words)} words)\n"
    out += f"  • Key sentences: {len(sentences)}\n"
    out += f"  • Topics found: {len(key_phrases)}\n"
    out += f"  • Named entities: {len(entities)}\n"
    out += f"  • Date references: {len(years)}\n"

    return out


def _openai_style(text, sentences, words):
    """OpenAI GPT: Conversational, engaging, well-organized."""

    key_phrases = _get_key_phrases(words)
    years = _extract_years(text)
    entities = _extract_named_entities(text)
    top = _get_top_sentences(sentences, 6)

    out = "💡 GPT ANALYSIS — AI-POWERED SUMMARY\n"
    out += "─" * 45 + "\n\n"

    # Engaging intro
    out += "Here's a comprehensive breakdown of what I found:\n\n"

    # Summary
    out += "📝 SUMMARY\n\n"
    for s in top[:3]:
        out += f"  {s}\n\n"

    # Key Takeaways
    out += "📌 KEY TAKEAWAYS\n\n"
    for i, s in enumerate(top[:5], 1):
        brief = s[:200] + ("..." if len(s) > 200 else "")
        out += f"  {i}. {brief}\n\n"

    # People & Places
    if entities:
        out += "👥 IMPORTANT NAMES MENTIONED\n\n"
        for i, e in enumerate(entities[:8], 1):
            ctx = _get_sentences_about(sentences, e.split()[0])
            if ctx:
                out += f"  {i}. {e}\n     {ctx[0][:150]}\n\n"
            else:
                out += f"  {i}. {e}\n\n"

    # Keywords
    out += "🏷️ RELATED KEYWORDS\n\n  "
    out += " • ".join([p.title() for p in key_phrases[:8]])
    out += "\n\n"

    # Historical refs
    if years:
        out += "📅 DATES & EVENTS\n\n"
        for y in years[:5]:
            ctx = _get_sentences_about(sentences, y)
            if ctx:
                out += f"  • {y}: {ctx[0][:160]}\n"
            else:
                out += f"  • {y}\n"
        out += "\n"

    # Quick stats
    out += "📊 CONTENT ANALYSIS\n\n"
    depth = _word_count_label(len(words))
    out += f"  • Depth: {depth}\n"
    out += f"  • Total data points: {len(sentences)}\n"
    num_facts = len([s for s in sentences if re.search(r'\d', s)])
    out += f"  • Factual statements: {num_facts}\n"
    out += f"  • Key topics: {len(key_phrases)}\n\n"

    # Conclusion
    out += "💬 BOTTOM LINE\n\n"
    if len(top) > 1:
        out += f"  {top[-1][:300]}\n"

    return out


def _grok_style(text, sentences, words):
    """Grok: Fast, direct, fact-heavy, with personality."""

    key_phrases = _get_key_phrases(words, 12)
    years = _extract_years(text)
    entities = _extract_named_entities(text)
    top = _get_top_sentences(sentences, 6)
    fact_sentences = [s for s in sentences if re.search(r'\d', s)]

    out = "⚡ GROK — RAPID INTELLIGENCE REPORT\n"
    out += "═" * 45 + "\n\n"

    # TL;DR
    out += "📋 TL;DR\n\n"
    if top:
        out += f"  {top[0][:300]}\n\n"

    # Hard Facts
    out += "✅ HARD FACTS\n\n"
    for s in fact_sentences[:6]:
        out += f"  → {s[:220]}\n\n"

    if not fact_sentences:
        for s in top[:4]:
            out += f"  → {s[:220]}\n\n"

    # Who's Who
    if entities:
        out += "🎯 WHO'S WHO\n\n"
        for e in entities[:6]:
            ctx = _get_sentences_about(sentences, e.split()[0])
            snippet = f" — {ctx[0][:120]}" if ctx else ""
            out += f"  • {e}{snippet}\n"
        out += "\n"

    # Trending
    out += "🔥 TRENDING KEYWORDS\n\n  "
    for i, p in enumerate(key_phrases[:10]):
        out += f"#{p} "
        if (i + 1) % 5 == 0:
            out += "\n  "
    out += "\n\n"

    # Timeline
    if years:
        out += "📅 TIMELINE: " + " → ".join(years[:6]) + "\n\n"
        for y in years[:4]:
            ctx = _get_sentences_about(sentences, y)
            if ctx:
                out += f"  {y}: {ctx[0][:160]}\n"
        out += "\n"

    # Data confidence
    out += "📊 CONFIDENCE METRICS\n\n"
    wc = len(words)
    conf = "🟢 HIGH" if wc > 500 else "🟡 MEDIUM" if wc > 200 else "🔴 LOW"
    out += f"  Data Confidence: {conf}\n"
    out += f"  Words Analyzed: {wc}\n"
    out += f"  Fact Density: {len(fact_sentences)}/{len(sentences)} sentences\n"
    out += f"  Named Entities: {len(entities)}\n"

    return out


def _claude_style(text, sentences, words):
    """Claude: Thorough, academic, deeply analytical."""

    key_phrases = _get_key_phrases(words, 12)
    years = _extract_years(text)
    entities = _extract_named_entities(text)
    top = _get_top_sentences(sentences, 6)

    out = "🧠 CLAUDE — DEEP ANALYTICAL REPORT\n"
    out += "━" * 45 + "\n\n"

    # Executive Summary
    out += "📄 EXECUTIVE SUMMARY\n\n"
    for s in top[:2]:
        out += f"  {s}\n\n"
    out += f"  This analysis examines {len(key_phrases)} primary themes "
    out += f"across {len(sentences)} data points, "
    out += f"referencing {len(entities)} named entities "
    out += f"and {len(years)} historical dates.\n\n"

    # Thematic Analysis
    out += "🔍 THEMATIC ANALYSIS\n\n"
    if len(key_phrases) >= 4:
        # Split into themes
        themes = [key_phrases[i:i+3] for i in range(0, min(len(key_phrases), 9), 3)]
        for ti, theme in enumerate(themes, 1):
            out += f"  Theme {ti}: {', '.join([p.title() for p in theme])}\n\n"
            for p in theme:
                related = _get_sentences_about(sentences, p)
                if related:
                    out += f"    ▸ {related[0][:200]}\n\n"
    else:
        for s in top[:4]:
            out += f"  • {s[:250]}\n\n"

    # Key Entities
    if entities:
        out += "👤 KEY ENTITIES & THEIR ROLES\n\n"
        for e in entities[:8]:
            ctx = _get_sentences_about(sentences, e.split()[0])
            out += f"  ◆ {e}\n"
            if ctx:
                out += f"    Context: {ctx[0][:180]}\n"
            out += "\n"

    # Historical Context
    if years:
        out += "📅 CHRONOLOGICAL ANALYSIS\n\n"
        for y in years:
            ctx = _get_sentences_about(sentences, y)
            if ctx:
                out += f"  [{y}] {ctx[0][:200]}\n\n"
            else:
                out += f"  [{y}] Referenced in the source material.\n\n"

    # Assessment
    out += "📊 QUALITY ASSESSMENT\n\n"
    depth = _word_count_label(len(words))
    fact_count = len([s for s in sentences if re.search(r'\d', s)])
    out += f"  • Content depth: {depth} ({len(words)} words analyzed)\n"
    out += f"  • Information density: {len(sentences)} extractable data points\n"
    out += f"  • Factual richness: {fact_count} quantitative statements\n"
    out += f"  • Entity coverage: {len(entities)} identifiable names/places\n"
    out += f"  • Temporal scope: {len(years)} date references\n\n"

    # Recommendations
    out += "💡 FURTHER READING\n\n"
    out += "  For deeper exploration, consider researching:\n"
    for p in key_phrases[:5]:
        out += f"  → {p.title()}\n"

    return out


def _ollama_style(text, sentences, words):
    """Ollama: Technical, data-driven, extraction-focused."""

    key_phrases = _get_key_phrases(words, 14)
    years = _extract_years(text)
    entities = _extract_named_entities(text)
    top = _get_top_sentences(sentences, 5)

    out = "🦙 OLLAMA — LOCAL NLP EXTRACTION\n"
    out += "═" * 45 + "\n\n"

    # Entity Extraction
    out += "🏷️ NAMED ENTITY RECOGNITION\n\n"
    if entities:
        out += "  ┌─ Detected Entities ────────────────────\n"
        for e in entities[:10]:
            etype = "PERSON" if len(e.split()) == 2 else "ORG/PLACE"
            out += f"  │  [{etype}] {e}\n"
        out += "  └──────────────────────────────────────\n\n"
    else:
        out += "  No named entities detected.\n\n"

    # Keyword Frequency
    out += "📊 KEYWORD FREQUENCY ANALYSIS\n\n"
    max_count = max((words.count(p) for p in key_phrases[:8]), default=1)
    for phrase in key_phrases[:10]:
        count = words.count(phrase)
        bar_len = int((count / max(max_count, 1)) * 20)
        bar = "█" * bar_len + "░" * (20 - bar_len)
        out += f"  {phrase:<20} [{bar}] {count}\n"
    out += "\n"

    # Content Extraction
    out += "📝 TOP EXTRACTED PASSAGES\n\n"
    for i, s in enumerate(top[:5], 1):
        out += f"  [{i}] {s[:280]}\n\n"

    # Numeric Extraction
    all_numbers = re.findall(r'\b\d[\d,.]*\b', text)
    percentages = re.findall(r'\d+\.?\d*\s*%', text)
    if all_numbers or years:
        out += "🔢 NUMERIC DATA EXTRACTION\n\n"
        if years:
            out += f"  Years: {', '.join(years)}\n"
        if percentages:
            out += f"  Percentages: {', '.join(set(percentages[:6]))}\n"
        out += f"  Total numeric values: {len(all_numbers)}\n\n"

    # Temporal references
    if years:
        out += "📅 TEMPORAL MAPPING\n\n"
        for y in years[:5]:
            ctx = _get_sentences_about(sentences, y)
            if ctx:
                out += f"  {y} ──▸ {ctx[0][:160]}\n"
            else:
                out += f"  {y} ──▸ [referenced]\n"
        out += "\n"

    # Processing stats
    out += "⚙️ PROCESSING STATISTICS\n\n"
    out += f"  ┌─────────────────────────────────────\n"
    out += f"  │  Tokens processed:    {len(words)}\n"
    out += f"  │  Sentences parsed:    {len(sentences)}\n"
    out += f"  │  Entities detected:   {len(entities)}\n"
    out += f"  │  Keywords extracted:  {len(key_phrases)}\n"
    out += f"  │  Numeric values:      {len(all_numbers)}\n"
    out += f"  │  Year references:     {len(years)}\n"
    out += f"  │  Content quality:     {_word_count_label(len(words))}\n"
    out += f"  └─────────────────────────────────────\n"

    return out