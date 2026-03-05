import tensorflow as tf
import numpy as np
from tensorflow import keras
from tensorflow.keras.applications import VGG16
from tensorflow.keras import layers, models
import os
from PIL import Image
import io

class AlzheimerDetectionModel:
    def __init__(self):
        self.model = None
        self.class_names = [
            "Non Demented",
            "Very Mild Demented",
            "Mild Demented",
            "Moderate Demented"
        ]
        self.img_height = 176
        self.img_width = 176
        self.build_model()
    
    def build_model(self):
        """Build a pre-trained VGG16-based model for Alzheimer's detection"""
        base_model = VGG16(
            input_shape=(self.img_height, self.img_width, 3),
            include_top=False,
            weights='imagenet'
        )
        
        # Freeze the base model
        base_model.trainable = False
        
        # Create new model
        model = models.Sequential([
            base_model,
            layers.GlobalAveragePooling2D(),
            layers.Dense(256, activation='relu'),
            layers.Dropout(0.5),
            layers.Dense(128, activation='relu'),
            layers.Dropout(0.3),
            layers.Dense(4, activation='softmax')
        ])
        
        model.compile(
            optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy']
        )
        
        self.model = model
        print("Model built successfully")
    
    def predict(self, image_bytes: bytes):
        """Predict Alzheimer's stage from brain scan image"""
        try:
            # Load and preprocess image
            img = Image.open(io.BytesIO(image_bytes))
            img = img.convert('RGB')
            img = img.resize((self.img_width, self.img_height))
            
            # Convert to array and preprocess
            img_array = tf.keras.preprocessing.image.img_to_array(img)
            img_array = tf.expand_dims(img_array, 0)  # Create batch dimension
            img_array = tf.keras.applications.vgg16.preprocess_input(img_array)
            
            # Make prediction
            predictions = self.model.predict(img_array, verbose=0)
            
            # Get predicted class and confidence
            predicted_class = np.argmax(predictions[0])
            confidence = float(predictions[0][predicted_class])
            
            # Get all class probabilities
            all_probabilities = {}
            for idx, prob in enumerate(predictions[0]):
                all_probabilities[self.class_names[idx]] = float(prob)
            
            return {
                "prediction": self.class_names[predicted_class],
                "confidence": confidence,
                "all_probabilities": all_probabilities,
                "status": "success"
            }
        except Exception as e:
            return {
                "status": "error",
                "message": str(e)
            }

# Global model instance
ml_model = AlzheimerDetectionModel()
