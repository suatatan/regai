import chromadb
from chromadb.utils import embedding_functions
from typing import List
from .models import Article
import os

# Persistent storage for Chroma
CHROMA_DATA_PATH = "./chroma_db"

# Using a local embedding function from sentence-transformers
# This requires sentence-transformers package
embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")

client = chromadb.PersistentClient(path=CHROMA_DATA_PATH)
collection = client.get_or_create_collection(
    name="resmi_gazete_articles", 
    embedding_function=embedding_function
)

def add_articles(articles: List[Article]):
    ids = [a.link for a in articles]
    documents = [a.title for a in articles]
    metadatas = [{"link": a.link, "date": a.date, "title": a.title} for a in articles]
    
    # Upsert to avoid duplicates
    collection.upsert(
        ids=ids,
        documents=documents,
        metadatas=metadatas
    )

def search_articles(query: str, limit: int = 10):
    results = collection.query(
        query_texts=[query],
        n_results=limit
    )
    
    formatted_results = []
    if results['ids']:
        for i in range(len(results['ids'][0])):
            formatted_results.append({
                "id": results['ids'][0][i],
                "title": results['metadatas'][0][i]['title'],
                "link": results['metadatas'][0][i]['link'],
                "date": results['metadatas'][0][i]['date'],
                "distance": results['distances'][0][i] if 'distances' in results else None
            })
    return formatted_results
