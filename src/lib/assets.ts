import fs from 'node:fs';
import path from 'node:path';

export interface PersonalAssets {
  hasProfilePhoto: boolean;
  hasResume: boolean;
  profilePhotoPath: string;
  resumePath: string;
}

const PROFILE_PHOTO_PUBLIC_PATH = '/assets/profile.jpg';
const RESUME_PUBLIC_PATH = '/assets/resume.pdf';

export function getPersonalAssets(): PersonalAssets {
  const publicDir = path.join(process.cwd(), 'public', 'assets');
  const hasProfilePhoto = fs.existsSync(path.join(publicDir, 'profile.jpg'));
  const hasResume = fs.existsSync(path.join(publicDir, 'resume.pdf'));

  return {
    hasProfilePhoto,
    hasResume,
    profilePhotoPath: PROFILE_PHOTO_PUBLIC_PATH,
    resumePath: RESUME_PUBLIC_PATH,
  };
}
