// Server configuration
export const SERVER_IP = 'localhost';
export const SERVER_PORT = 8000;
export const CLIENT_PORT = 3000;

// Base URLs
export const BASE_URL = `http://${SERVER_IP}:${SERVER_PORT}`;
export const CLIENT_URL = `http://${SERVER_IP}:${CLIENT_PORT}`;

// Class join link generator
export const getClassJoinLink = (classCode) => {
  return `${CLIENT_URL}/student/join-class?code=${classCode}`;
};

// Live class link generator
export const getLiveClassLink = (classId) => {
  return `${CLIENT_URL}/live-class/${classId}`;
};
