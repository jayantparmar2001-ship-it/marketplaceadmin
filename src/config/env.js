// src/config/env.js
import { Platform } from 'react-native';

export const APP_ENV = 'production'; // 'local' | 'production'

const isProduction = APP_ENV === 'production' || (
  typeof window !== 'undefined' && (
    window.location.hostname.includes('onrender.com') ||
    window.location.protocol === 'https:'
  )
);

const prodHost = 'golive-uplo.onrender.com';

const PROD_URL = `https://${prodHost}/api`;

// Dynamically determine the local host.
const localHost = Platform.OS === 'web' 
  ? window.location.hostname 
  : '192.168.29.240';

const LOCAL_URL = `http://${localHost}:8083/api`;

export const API_BASE_URL = isProduction ? PROD_URL : LOCAL_URL;

// Base URL without /api
export const BASE_URL = isProduction 
  ? `https://${prodHost}` 
  : `http://${localHost}:8083`;
