// Google Drive API integration
// Uses runtime-loaded Google APIs (gapi + gis)

const DEFAULT_CLIENT_ID = "1077128548513-aau7umsvf2f1vgdkpkvesi9rpbllnmfg.apps.googleusercontent.com";
const FOLDER_ID = "1jGNu5__CWuoQZ_noZqQR02wgOLgU5Ke_";
const SCOPES = "https://www.googleapis.com/auth/drive.readonly";
const DISCOVERY_DOC = "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest";

export const getClientId = () => localStorage.getItem("google_client_id") || DEFAULT_CLIENT_ID;
export const setClientId = (id: string) => localStorage.setItem("google_client_id", id);

let tokenClient: any = null;
let accessToken: string | null = null;

export const getAccessToken = () => accessToken;

export interface DriveTrack {
  id: string;
  name: string;
  title: string;
  artist: string;
  album: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
  thumbnailLink?: string;
  duration?: number;
}

function parseFileName(name: string): { title: string; artist: string; album: string } {
  const withoutExt = name.replace(/\.(mp3|wav|flac|m4a|aac|ogg|wma)$/i, "");
  const dashSplit = withoutExt.split(" - ");
  if (dashSplit.length >= 2) {
    return { artist: dashSplit[0].trim(), title: dashSplit.slice(1).join(" - ").trim(), album: "Unknown Album" };
  }
  const underscoreSplit = withoutExt.split("_");
  if (underscoreSplit.length >= 2) {
    return { artist: underscoreSplit[0].trim(), title: underscoreSplit.slice(1).join(" ").trim(), album: "Unknown Album" };
  }
  return { title: withoutExt, artist: "Unknown Artist", album: "Unknown Album" };
}

export async function loadGapiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById("gapi-script")) { resolve(); return; }
    const script = document.createElement("script");
    script.id = "gapi-script";
    script.src = "https://apis.google.com/js/api.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load GAPI"));
    document.head.appendChild(script);
  });
}

export async function loadGisScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById("gis-script")) { resolve(); return; }
    const script = document.createElement("script");
    script.id = "gis-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load GIS"));
    document.head.appendChild(script);
  });
}

export async function initGapi(): Promise<void> {
  const g = (window as any).gapi;
  await new Promise<void>((resolve) => { g.load("client", resolve); });
  await g.client.init({ discoveryDocs: [DISCOVERY_DOC] });
}

export function initTokenClient(onSuccess: () => void, onError: (err: string) => void): void {
  const clientId = getClientId();
  if (!clientId) { onError("No Google Client ID configured"); return; }

  const google = (window as any).google;
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: SCOPES,
    callback: (response: any) => {
      if (response.error) { onError(response.error); return; }
      accessToken = response.access_token;
      onSuccess();
    },
  });
}

export function requestAccessToken(): void {
  if (!tokenClient) throw new Error("Token client not initialized");
  tokenClient.requestAccessToken({ prompt: accessToken ? "" : "consent" });
}

export function revokeToken(): void {
  if (accessToken) {
    const google = (window as any).google;
    google.accounts.oauth2.revoke(accessToken, () => { accessToken = null; });
  }
}

export async function listAudioFiles(): Promise<DriveTrack[]> {
  const g = (window as any).gapi;
  const audioMimes = ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/flac", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg"];
  const mimeQuery = audioMimes.map((m) => `mimeType='${m}'`).join(" or ");
  const query = `'${FOLDER_ID}' in parents and (${mimeQuery}) and trashed=false`;

  let allFiles: DriveTrack[] = [];
  let pageToken: string | undefined;

  do {
    const response = await g.client.drive.files.list({
      q: query,
      fields: "nextPageToken, files(id, name, mimeType, size, modifiedTime, thumbnailLink)",
      pageSize: 100,
      pageToken,
      orderBy: "name",
    });

    const files = response.result.files || [];
    const tracks: DriveTrack[] = files.map((f: any) => {
      const parsed = parseFileName(f.name || "Unknown");
      return {
        id: f.id!, name: f.name || "Unknown",
        title: parsed.title, artist: parsed.artist, album: parsed.album,
        mimeType: f.mimeType || "audio/mpeg",
        size: parseInt(f.size || "0"),
        modifiedTime: f.modifiedTime || "",
        thumbnailLink: f.thumbnailLink,
      };
    });

    allFiles = allFiles.concat(tracks);
    pageToken = response.result.nextPageToken;
  } while (pageToken);

  return allFiles;
}

import { getMockStreamUrl } from "./mockData";

export function getStreamUrl(fileId: string): string {
  // If it's one of our hardcoded public tracks or has a mock prefix, use the direct link
  // All our tracks now use real IDs but we can still check if they are in our mock list
  return getMockStreamUrl(fileId);
}
