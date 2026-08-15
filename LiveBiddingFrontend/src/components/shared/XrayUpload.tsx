import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRef } from "react";


interface XrayUploadProps {
  onUpload?: (file: File) => void;
}

interface RecommendedHospital {
  hospital: string;
  province: string;
  latitude: number;
  longitude: number;
  distance_km: number;
}

interface XrayResult {
  xRayImageUrl: string;
  confidence: number;
  result: string;
  gradCamUrl: string;
  recommendedHospitals: RecommendedHospital[];
}

export default function XrayUpload({ onUpload }: XrayUploadProps) {
  const { token } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<XrayResult | null>(null);
  const [error, setError] = useState<string>('');
const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    if (!token) {
      setError('Authentication required. Please log in again.');
      return;
    }
    
    setUploading(true);
    setError('');
    try {
    const formData = new FormData();
formData.append("XRayImage", file);

      const response = await fetch('https://localhost:7060/api/XRayRecords/detect-pneumonia', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        }
        throw new Error(`Upload failed with status ${response.status}`);
      }
      
      const data = await response.json();
      if (data.success && data.data) {
        setResult(data.data);
        onUpload?.(file);
      } else {
        setError('Failed to process X-ray. Please try again.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload X-ray. Please check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Chest X-Ray</h2>
        
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}
        
        {!preview ? (
          <div className="border-2 border-dashed border-blue-300 rounded-lg p-12 text-center">
            <div className="text-5xl mb-4">📷</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload Chest X-Ray Image</h3>
            <p className="text-gray-600 mb-6">Drag and drop your image here or click to browse</p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="xray-input"
            />
          <input
    ref={fileInputRef}
    type="file"
    accept="image/*"
    hidden
    onChange={handleFileChange}
/>

<button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    className="bg-blue-600 text-white px-8 py-3 rounded-lg"
>
    Select File
</button>
            <p className="text-sm text-gray-500 mt-4">Supported formats: JPG, PNG</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="border-2 border-blue-300 rounded-lg p-6 bg-blue-50">
              <img src={preview} alt="X-ray preview" className="max-h-96 mx-auto rounded-lg" />
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
              >
                {uploading ? 'Analyzing...' : 'Analyze X-Ray'}
              </button>
              <button
                onClick={() => {
                  setFile(null);
                  setPreview('');
                  setResult(null);
                  setError('');
                }}
                className="flex-1 bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-500 transition"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          {/* Analysis Result Card */}
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Analysis Result</h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className={`rounded-lg p-6 border-l-4 ${
                result.result === 'Pneumonia Detected' ? 'bg-red-50 border-red-600' : 'bg-green-50 border-green-600'
              }`}>
                <h3 className="font-semibold text-gray-900 mb-4">Pneumonia Detection</h3>
                <p className={`text-3xl font-bold ${
                  result.result === 'Pneumonia Detected' ? 'text-red-600' : 'text-green-600'
                }`}>
                  {result.result}
                </p>
                <p className="text-gray-600 text-sm mt-2">Confidence: {(result.confidence * 100).toFixed(2)}%</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-600">
                <h3 className="font-semibold text-gray-900 mb-4">Image Information</h3>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Processed Image:</span>
                </p>
                <p className="text-xs text-gray-600 mt-1 break-all">{result.xRayImageUrl}</p>
              </div>
            </div>
          </div>

          {/* GradCAM Heatmap */}
          {result.gradCamUrl && (
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Visual Explainability (GradCAM)</h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <img src={`https://localhost:7060${result.gradCamUrl}`} alt="GradCAM Heatmap" className="max-h-96 mx-auto rounded-lg" />
                <p className="text-sm text-gray-600 mt-4">Red/hot areas indicate regions of interest for pneumonia detection</p>
              </div>
            </div>
          )}

          {/* Recommended Hospitals */}
          {result.recommendedHospitals && result.recommendedHospitals.length > 0 && (
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">📍 Recommended Hospitals Nearby</h2>
              <div className="space-y-4">
                {result.recommendedHospitals.map((hospital, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{hospital.hospital}</h3>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <p><span className="font-medium">Province:</span> {hospital.province}</p>
                          <p><span className="font-medium">Location:</span> {hospital.latitude.toFixed(4)}, {hospital.longitude.toFixed(4)}</p>
                          <p className={`font-semibold ${
                            hospital.distance_km < 10 ? 'text-green-600' : 
                            hospital.distance_km < 50 ? 'text-yellow-600' : 'text-orange-600'
                          }`}>
                            📏 {hospital.distance_km.toFixed(2)} km away
                          </p>
                        </div>
                      </div>
                      <button className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition whitespace-nowrap">
                        Get Directions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <span className="font-semibold">💡 Tip:</span> These are the nearest hospitals based on your location. Please consult with a medical professional for proper treatment.
                </p>
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Medical Recommendations</h2>
            <div className={`rounded-lg p-6 ${
              result.result === 'Pneumonia Detected' ? 'bg-red-50 border-l-4 border-red-600' : 'bg-green-50 border-l-4 border-green-600'
            }`}>
              <ul className="space-y-3 text-gray-700">
                {result.result === 'Pneumonia Detected' ? (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="text-red-600 font-bold">⚠️</span>
                      Seek immediate medical attention
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-red-600 font-bold">⚠️</span>
                      Visit one of the recommended hospitals above
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-red-600 font-bold">⚠️</span>
                      Consult with a chest specialist or radiologist
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-red-600 font-bold">⚠️</span>
                      Get urgent professional medical evaluation
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">✓</span>
                      Pneumonia not detected - Good news!
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">✓</span>
                      Continue regular health checkups
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">✓</span>
                      Maintain healthy lifestyle and hygiene
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">✓</span>
                      Consult doctor for any concerns
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
