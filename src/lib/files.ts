import { FileImage, FileText, Figma, FileArchive } from 'lucide-react';
import { type FileKind } from '../types';

export const fileSize = (bytes: number) =>
  bytes > 1e6
    ? `${(bytes / 1e6).toFixed(1).replace('.', ',')} MB`
    : `${Math.round(bytes / 1e3)} KB`;

export const FILE_ICON = {
  img: FileImage,
  pdf: FileText,
  doc: FileText,
  fig: Figma,
  zip: FileArchive,
};

export const fileKind = (name: string): FileKind =>
  /\.(png|jpe?g|gif|webp|svg)$/i.test(name)
    ? 'img'
    : /\.pdf$/i.test(name)
      ? 'pdf'
      : /\.fig$/i.test(name)
        ? 'fig'
        : /\.(zip|rar)$/i.test(name)
          ? 'zip'
          : 'doc';
