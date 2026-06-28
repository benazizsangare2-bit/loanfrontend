export interface UploadResult {
  file_path: string;
  document_type: string;
  message: string;
}

export function uploadDocument(
  applicationId: number,
  documentType: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("application_id", String(applicationId));
    fd.append("document_type", documentType);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (res.success && res.data) {
          resolve({
            file_path: res.data.file_path || "",
            document_type: res.data.document_type || documentType,
            message: res.data.message || "",
          });
        } else {
          reject(new Error(res.message || "Upload failed"));
        }
      } catch {
        reject(new Error("Invalid response"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));
    xhr.timeout = 60000;
    xhr.send(fd);
  });
}
