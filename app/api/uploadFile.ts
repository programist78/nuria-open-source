import { backendUrl } from "@/config/backend";
import * as ImagePicker from 'expo-image-picker';
import axios from 'redaxios';
import tokenService from '../services/token';

export interface ResponseType {
  message: string;
  url: string;
}

const uploadFile = async (file: ImagePicker.ImagePickerAsset | null) => {
  if (!file) return null;

  const formData = new FormData();
  const token = await tokenService.get();

  formData.append('image', {
    uri: file.uri,
    type: file.mimeType || 'image/jpeg',
    name: file.fileName || 'photo.jpg',
  } as any);

  const { data } = await axios.post<ResponseType>(
    `${backendUrl}/image/upload`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data || null;
};

export default uploadFile;

