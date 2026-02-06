from .grid_searcher import GridSearcher
from .trainer import Trainer
from .language_model import TransformersQG
from .data import get_dataset, get_reference_files, DEFAULT_CACHE_DIR
try:
    from .automatic_evaluation import evaluate, compute_metrics
    from .automatic_evaluation_tool import QAAlignedF1Score, Bleu, Meteor, Rouge, BERTScore, MoverScore
except ImportError:
    import logging
    logging.warning("Evaluation modules could not be imported. Some metrics (like MoverScore) may be unavailable.")
from .spacy_module import SpacyPipeline
