from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

def calculate_plagiarism(new_text, existing_submissions):
    if not existing_submissions:
        return 0.0, None

    texts = [s.text_content for s in existing_submissions]
    all_texts = texts + [new_text]

    vectorizer = TfidfVectorizer().fit_transform(all_texts)
    vectors = vectorizer.toarray()

    new_vector = vectors[-1].reshape(1, -1)
    existing_vectors = vectors[:-1]

    similarities = cosine_similarity(new_vector, existing_vectors)[0]
    
    max_sim_index = similarities.argmax()
    max_sim_score = similarities[max_sim_index]
    
    highest_match_id = existing_submissions[max_sim_index].id
    
    return float(max_sim_score * 100), highest_match_id

def get_common_ngrams(text1, text2, n=5):
    """
    Finds common sequences of n words between two documents.
    Returns a list of common phrases.
    """
    def tokenize(text):
        return re.findall(r'\w+', text.lower())

    words1 = tokenize(text1)
    words2 = tokenize(text2)

    ngrams1 = set([' '.join(words1[i:i+n]) for i in range(len(words1)-n+1)])
    ngrams2 = set([' '.join(words2[i:i+n]) for i in range(len(words2)-n+1)])

    common = ngrams1.intersection(ngrams2)
    return list(common)

def highlight_plagiarism(text, common_ngrams):
    """
    This is a helper to mark n-grams in the text.
    For simplicity, we can return the list of common n-grams to the frontend
    and let the frontend handle the visual highlighting.
    """
    return common_ngrams
