import { useState, useCallback } from 'react';
import { useTransactionStore } from '../../store/transactionStore';
import { useAccountStore } from '../../store/accountStore';

interface UploadExcelProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export default function UploadExcel({ onSuccess, onClose }: UploadExcelProps) {
  const { uploadFile } = useTransactionStore();
  const { fetchAccounts } = useAccountStore();

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const excelFile = files.find(
      (file) =>
        file.name.endsWith('.xlsx') ||
        file.name.endsWith('.xls') ||
        file.type.includes('spreadsheet') ||
        file.type.includes('excel')
    );

    if (excelFile) {
      setSelectedFile(excelFile);
      setError(null);
    } else {
      setError('Please upload an Excel file (.xlsx or .xls)');
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
    }
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate progress (since we don't have real progress from the API)
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const result = await uploadFile(selectedFile);

      clearInterval(progressInterval);
      setProgress(100);

      setUploadResult(result);

      // Refresh accounts list
      await fetchAccounts();

      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setError(null);
    setProgress(0);
  };

  const handleClose = () => {
    handleReset();
    if (onClose) {
      onClose();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-2xl mx-auto">
      {!uploadResult ? (
        <>
          {/* Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-lg p-12 text-center transition-colors
              ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
              ${selectedFile ? 'bg-gray-50' : ''}
            `}
          >
            {!selectedFile ? (
              <>
                <div className="mb-4">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Drop your Excel file here
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  or click to browse
                </p>
                <input
                  type="file"
                  id="file-upload"
                  accept=".xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Select File
                </label>
                <p className="text-xs text-gray-500 mt-4">
                  Supported formats: .xlsx, .xls (Max 10MB)
                </p>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center space-x-3">
                  <svg
                    className="h-10 w-10 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>

                {uploading && (
                  <div className="w-full">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Uploading...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {!uploading && (
                  <div className="flex space-x-3 justify-center">
                    <button
                      onClick={handleUpload}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                    >
                      Upload & Process
                    </button>
                    <button
                      onClick={handleReset}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <svg
                  className="h-5 w-5 text-red-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="ml-3 text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Success Summary */
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center mb-6">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900">
              Upload Successful!
            </h3>
          </div>

          <div className="space-y-4">
            {/* File Info */}
            <div className="bg-gray-50 rounded-md p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">File Information</h4>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-600">File:</span>{' '}
                  <span className="font-medium">{uploadResult.uploadBatch.fileName}</span>
                </p>
                <p>
                  <span className="text-gray-600">Type:</span>{' '}
                  <span className="font-medium">{uploadResult.uploadBatch.fileType}</span>
                </p>
                <p>
                  <span className="text-gray-600">Rows Processed:</span>{' '}
                  <span className="font-medium">{uploadResult.uploadBatch.rowCount}</span>
                </p>
              </div>
            </div>

            {/* Account Info */}
            <div className="bg-blue-50 rounded-md p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                {uploadResult.account.created ? '✨ New Account Created' : '📋 Existing Account Used'}
              </h4>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-600">Name:</span>{' '}
                  <span className="font-medium">{uploadResult.account.name}</span>
                </p>
                <p>
                  <span className="text-gray-600">Type:</span>{' '}
                  <span className="font-medium">{uploadResult.account.type}</span>
                </p>
                {uploadResult.account.accountNumber && (
                  <p>
                    <span className="text-gray-600">Account #:</span>{' '}
                    <span className="font-medium">{uploadResult.account.accountNumber}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Transaction Stats */}
            <div className="bg-green-50 rounded-md p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Transactions Imported</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Inserted:</p>
                  <p className="text-2xl font-bold text-green-600">
                    {uploadResult.transactions.inserted}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Skipped:</p>
                  <p className="text-2xl font-bold text-gray-600">
                    {uploadResult.transactions.skipped}
                  </p>
                </div>
              </div>
            </div>

            {/* Errors */}
            {uploadResult.transactions.errors.length > 0 && (
              <div className="bg-yellow-50 rounded-md p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">⚠️ Warnings</h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {uploadResult.transactions.errors.map((err: string, idx: number) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 flex space-x-3">
            <button
              onClick={handleReset}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
            >
              Upload Another File
            </button>
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
