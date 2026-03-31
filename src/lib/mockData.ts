import type { DriveTrack } from "./googleDrive";

export const MOCK_TRACKS: DriveTrack[] = [
  { "id": "145wbhlBO_FoAbwn7lHlDPbLUOHfEnLfp", "name": "Balcony Mix Africa Presents Kelvin Momo.mp3", "title": "Balcony Mix Africa Presents Kelvin Momo", "artist": "Kelvin Momo", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1yHIWrQLxLPwKpNLE231hXZ4xO6J8WgTI", "name": "Dlala Stixx ( Revisit ).mp3", "title": "Dlala Stixx ( Revisit )", "artist": "Stixx", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1wyZuGgLEKc1Z5L3sLYdOpg1XIv1_uZm-", "name": "February Mix Mixed By Artwork Sounds.mp3", "title": "February Mix", "artist": "Artwork Sounds", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1bEeCHGBiz7_AW-DksWyvcjYsuGpSwI8L", "name": "Groove Cartel Presents Chymamusique.mp3", "title": "Groove Cartel Presents Chymamusique", "artist": "Chymamusique", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "11N1rO_66kts5opOMR6ZcmzmnEMq4Z6tV", "name": "January Mix Mixed By Artwork Sounds.mp3", "title": "January Mix", "artist": "Artwork Sounds", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1UO2sj2HI9WfXGEKs5o7NFTLc1qwNsjnL", "name": "Live Production Mix (Soulful Exclusives).mp3", "title": "Live Production Mix", "artist": "Soulful Exclusives", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "125xY_aJAhzhRE4MAcfbqAEGFsESkMjpF", "name": "Ndiredi (Thabo Tonick's Bootleg Print).mp3", "title": "Ndiredi (Bootleg)", "artist": "Thabo Tonick", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1rY7IGEUUE5jT-nQeRGE2nS3nJ6xp6jEg", "name": "Shela (feat. Boohle & Nia Pearl).mp3", "title": "Shela", "artist": "Boohle & Nia Pearl", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1YYASjCRz3rzUvkfIdIt-cF3V8HvZjeos", "name": "Soulful Gospel House Mix (28 July 2024).mp3", "title": "Soulful Gospel House Mix", "artist": "Various", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1lbS-AvgEdnPHCcZki9qNCOm3J5_dYHN1", "name": "Stixx’s 100% Production Mix February 2025.mp3", "title": "100% Production Mix", "artist": "Stixx", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1F3XRJqjgToawEFX4fSa2ux6VRHKIsWeH", "name": "TEEPEEMASSOXS x ABL presents Friends & Family.mp3", "title": "Friends & Family (ABL)", "artist": "TEEPEEMASSOXS", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "1kNoDgwJ8oJn5b-GSA-D194sEs2ErwiIc", "name": "TEEPEEMASSOXS x Altar Bar Live presents Friends & Family.mp3", "title": "Friends & Family (Altar Bar)", "artist": "TEEPEEMASSOXS", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" },
  { "id": "11pTg1cXl4q1yxFJDWOL7ile0iKE5CfZd", "name": "The City Syndicate ft. Njelic.mp3", "title": "The City Syndicate", "artist": "Njelic", "album": "Drive Music", "mimeType": "audio/mpeg", "size": 0, "modifiedTime": "" }
];

export const getMockStreamUrl = (trackId: string): string => {
  return `https://drive.google.com/uc?export=download&id=${trackId}`;
};
