import { axiosClient } from './axiosClient';

export interface UploadedFileResponse {
  url: string;
  path: string;
  filename: string;
  size: number;
  contentType: string;
}

export const fileApi = {
  async upload(file: File, folder: 'audio' | 'images' | 'covers' | 'general' = 'general'): Promise<UploadedFileResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    const res = await axiosClient.post<UploadedFileResponse>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};
