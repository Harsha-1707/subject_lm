FROM tiangolo/uvicorn-gunicorn-fastapi:python3.9

WORKDIR /app
COPY . /app

RUN pip install --no-cache-dir -U pip
RUN pip install --no-cache-dir .
RUN pip install --no-cache-dir uvicorn fastapi pydantic spacy_ke pytextrank protobuf psutil "lmppl>=0.1.2"

# pre-download the most common spaCy model
RUN python -m spacy download en_core_web_sm

# The application uses lazy loading for other models, 
# but we can pre-download them if needed. 
# For now, English is enough for a smoke test.

ENV PORT 8080
EXPOSE 8080

# We use app_local:app to run with local models by default in the container
CMD ["uvicorn", "app_local:app", "--host", "0.0.0.0", "--port", "8080"]
