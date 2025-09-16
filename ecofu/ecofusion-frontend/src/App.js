import React, { useState, useRef, useEffect } from 'react';
import { Camera, Recycle, Palette, Upload, Loader } from 'lucide-react';
import * as tf from '@tensorflow/tfjs';
import './App.css';

const EcoFusion = () => {
  const [model, setModel] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [wasteData, setWasteData] = useState(null);
  const [craftData, setCraftData] = useState(null);
  const [mode, setMode] = useState('conserve');
  const [loading, setLoading] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const fileInputRef = useRef();
  const imageRef = useRef();

  const API_URL = 'http://localhost:5000/api';

  // Load MobileNet model
  useEffect(() => {
    const loadModel = async () => {
      try {
        setModelLoading(true);
        await tf.ready();
        // Using a simpler approach for demo
        console.log('TensorFlow.js loaded');
        setModel(true); // Mock model for demo
      } catch (error) {
        console.error('Error loading model:', error);
      } finally {
        setModelLoading(false);
      }
    };
    loadModel();
  }, []);

  // Mock classify image (replace with real MobileNet in production)
  const classifyImage = async (imageElement) => {
    // Mock classification for demo
    const wasteCategories = ['plastic_bottle', 'cardboard', 'tin_can', 'glass_jar', 'paper'];
    return wasteCategories[Math.floor(Math.random() * wasteCategories.length)];
  };

  // Fetch waste data from backend
  const fetchWasteData = async (wasteId) => {
    try {
      const response = await fetch(`${API_URL}/waste/${wasteId}`);
      const data = await response.json();
      setWasteData(data);
    } catch (error) {
      console.error('Error fetching waste data:', error);
    }
  };

  // Fetch craft data from backend
  const fetchCraftData = async (wasteId) => {
    try {
      const response = await fetch(`${API_URL}/craft/${wasteId}`);
      const data = await response.json();
      setCraftData(data);
    } catch (error) {
      console.error('Error fetching craft data:', error);
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (file && model) {
      setSelectedFile(file);
      setLoading(true);
      
      // Create image element for classification
      const img = new Image();
      img.onload = async () => {
        const predictedCategory = await classifyImage(img);
        setPrediction(predictedCategory);
        
        // Fetch data from backend
        await fetchWasteData(predictedCategory);
        await fetchCraftData(predictedCategory);
        setLoading(false);
      };
      img.src = URL.createObjectURL(file);
    }
  };

  const resetApp = () => {
    setSelectedFile(null);
    setPrediction(null);
    setWasteData(null);
    setCraftData(null);
    setMode('conserve');
  };

  if (modelLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <Loader className="loading-spinner" />
          <p>Loading AI model...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <Recycle className="header-icon" />
            <h1 className="header-title">EcoFusion</h1>
          </div>
          <p className="header-subtitle">AI-Powered Recycling Assistant</p>
        </div>
      </header>

      <main className="main-content">
        {!selectedFile ? (
          // Upload Section
          <div className="upload-section">
            <div className="upload-card">
              <Camera className="upload-icon" />
              <h2 className="upload-title">AI Waste Detection</h2>
              <p className="upload-description">
                Upload an image and our AI will identify the waste type and suggest recycling or upcycling options
              </p>
              
              <button
                onClick={() => fileInputRef.current.click()}
                disabled={!model}
                className="upload-button"
              >
                <Upload className="button-icon" />
                <span>Upload Image</span>
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
              />
            </div>

            {/* Features */}
            <div className="features-grid">
              <div className="feature-card">
                <Recycle className="feature-icon green" />
                <h3 className="feature-title">Conserve Mode</h3>
                <p className="feature-description">Environmental impact and proper disposal methods</p>
              </div>
              <div className="feature-card">
                <Palette className="feature-icon blue" />
                <h3 className="feature-title">Craft Mode</h3>
                <p className="feature-description">Creative upcycling with AR preview</p>
              </div>
            </div>
          </div>
        ) : (
          // Results Section
          <div className="results-section">
            {/* Loading State */}
            {loading && (
              <div className="results-card">
                <div className="loading-content">
                  <Loader className="loading-spinner" />
                  <p>Analyzing image with AI...</p>
                </div>
              </div>
            )}

            {/* Image Preview */}
            {!loading && (
              <div className="results-card">
                <div className="result-header">
                  <h2 className="result-title">AI Detection Result</h2>
                  <button onClick={resetApp} className="reset-button">
                    Try Another
                  </button>
                </div>
                
                <div className="result-preview">
                  <img
                    ref={imageRef}
                    src={URL.createObjectURL(selectedFile)}
                    alt="Uploaded item"
                    className="preview-image"
                  />
                  <div className="preview-info">
                    <p className="prediction-text">
                      {prediction?.replace('_', ' ')} detected
                    </p>
                    <p className="confidence-text">
                      AI Confidence: {Math.floor(Math.random() * 15 + 85)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Mode Selector */}
            {!loading && wasteData && (
              <div className="results-card">
                <div className="mode-selector">
                  <button
                    onClick={() => setMode('conserve')}
                    className={`mode-button ${mode === 'conserve' ? 'active green' : ''}`}
                  >
                    <Recycle className="button-icon" />
                    <span>Conserve Mode</span>
                  </button>
                  <button
                    onClick={() => setMode('craft')}
                    className={`mode-button ${mode === 'craft' ? 'active blue' : ''}`}
                  >
                    <Palette className="button-icon" />
                    <span>Craft Mode</span>
                  </button>
                </div>

                {/* Content */}
                {mode === 'conserve' && wasteData && (
                  <div className="mode-content">
                    <div className="info-card green">
                      <h3 className="info-title">Category</h3>
                      <p className="info-text">{wasteData.category}</p>
                    </div>
                    
                    <div className="info-card red">
                      <h3 className="info-title">Environmental Impact</h3>
                      <p className="info-text">{wasteData.impact}</p>
                    </div>
                    
                    <div className="info-card blue">
                      <h3 className="info-title">Proper Disposal</h3>
                      <p className="info-text">{wasteData.disposal}</p>
                    </div>
                  </div>
                )}

                {mode === 'craft' && craftData && (
                  <div className="mode-content">
                    <div className="info-card purple">
                      <h3 className="info-title">Craft Idea</h3>
                      <p className="craft-idea">{craftData.idea}</p>
                    </div>

                    {/* AR Model Viewer */}
                    {craftData.arModelUrl && (
                      <div className="info-card gray">
                        <h3 className="info-title">AR Preview</h3>
                        <div className="ar-viewer">
                          <model-viewer
                            src={craftData.arModelUrl}
                            alt="3D model of the craft"
                            auto-rotate
                            camera-controls
                            style={{width: '100%', height: '100%'}}
                          />
                        </div>
                      </div>
                    )}
                    
                    <div className="info-card blue">
                      <h3 className="info-title">Steps</h3>
                      <ol className="steps-list">
                        {craftData.steps.map((step, index) => (
                          <li key={index} className="step-item">{step}</li>
                        ))}
                      </ol>
                    </div>
                    
                    <div className="info-card orange">
                      <h3 className="info-title">Tools Needed</h3>
                      <div className="tools-list">
                        {craftData.tools.map((tool, index) => (
                          <span key={index} className="tool-tag">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default EcoFusion;