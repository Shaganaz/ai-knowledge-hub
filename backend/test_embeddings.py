
from app.services.embedding_service import generate_embedding

text = "AI Knowledge Hub stores documents and answers questions using AI."

embedding = generate_embedding(text)

print("Embedding generated successfully!")
print("Number of dimensions:", len(embedding))
print("First 5 values:", embedding[:5])
