import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function DocumentDropzone({ onDrop, accept, maxSize = 26214400 }) {
  const onDropAccepted = useCallback((acceptedFiles) => {
    onDrop(acceptedFiles);
  }, [onDrop]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop: onDropAccepted,
    accept: accept || {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize
  });

  return (
    <div 
      {...getRootProps()} 
      className={`bg-surface border-[1.5px] border-dashed rounded-[14px] p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? 'border-accent bg-accent-soft/20' : 
        isDragReject ? 'border-danger bg-danger-soft/20' : 
        'border-accent/30 hover:border-accent'
      }`}
    >
      <input {...getInputProps()} />
      <div className="w-10 h-10 bg-accent-soft rounded-[10px] mx-auto mb-3 flex items-center justify-center text-[18px]">
        📄
      </div>
      <div className="text-[14px] font-medium text-ink mb-1">
        {isDragActive ? 'Drop files here...' : <>Drop files here or <span className="text-accent">browse</span></>}
      </div>
      <div className="text-[12px] text-ink3">
        PDF, DOC, DOCX, JPG, PNG &middot; Max 25MB per file
      </div>
    </div>
  );
}
