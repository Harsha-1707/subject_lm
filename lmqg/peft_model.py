import logging
import torch
from peft import get_peft_model, PromptTuningConfig, TaskType, PromptTuningInit
from .language_model import TransformersQG, load_language_model

class PEFTTransformersQG(TransformersQG):
    """ PEFT-enabled Transformers Language Model for Question Generation. """

    def __init__(self, 
                 model: str = 't5-base',
                 num_virtual_tokens: int = 20,
                 prompt_tuning_init: str = "TEXT",
                 prompt_tuning_init_text: str = "Generate a question for the following context:",
                 tokenizer_name_or_path: str = "t5-base",
                 **kwargs):
        """
        Initializes a PEFT-wrapped T5 model for prompt tuning.
        """
        # Initialize the base class which loads the standard model
        TransformersQG.__init__(self, model=model, **kwargs)
        
        logging.info("Wrapping model with PEFT PromptTuningConfig")
        
        peft_config = PromptTuningConfig(
            task_type=TaskType.SEQ_2_SEQ_LM,
            prompt_tuning_init=PromptTuningInit.TEXT,
            num_virtual_tokens=num_virtual_tokens,
            prompt_tuning_init_text=prompt_tuning_init_text,
            tokenizer_name_or_path=tokenizer_name_or_path,
        )
        
        # Wrap the model
        if isinstance(self.model, torch.nn.DataParallel):
            self.model.module = get_peft_model(self.model.module, peft_config)
        else:
            self.model = get_peft_model(self.model, peft_config)
            
        self.model.print_trainable_parameters()
        logging.info("PEFT model initialized successfully")

    def save(self, save_dir):
        """ Save PEFT adapter and tokenizer. """
        logging.info(f'saving PEFT model to {save_dir}')
        if isinstance(self.model, torch.nn.DataParallel):
            self.model.module.save_pretrained(save_dir)
        else:
            self.model.save_pretrained(save_dir)
            
        logging.info('saving tokenizer')
        self.tokenizer.save_pretrained(save_dir)
