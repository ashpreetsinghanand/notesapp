import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@notes_app_users';
const NOTES_KEY = '@notes_app_notes';
const CURRENT_USER_KEY = '@notes_app_current_user';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  body: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

// User operations
export const getUsers = async (): Promise<User[]> => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const saveUser = async (user: User): Promise<void> => {
  try {
    const users = await getUsers();
    users.push(user);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving user:', error);
    throw error;
  }
};

export const getUserByUsername = async (username: string): Promise<User | null> => {
  try {
    const users = await getUsers();
    return users.find(u => u.username === username) || null;
  } catch (error) {
    console.error('Error getting user by username:', error);
    return null;
  }
};

// Current user session
export const setCurrentUser = async (user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error setting current user:', error);
    throw error;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

export const clearCurrentUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  } catch (error) {
    console.error('Error clearing current user:', error);
    throw error;
  }
};

// Notes operations
export const getNotes = async (userId: string): Promise<Note[]> => {
  try {
    const notesJson = await AsyncStorage.getItem(NOTES_KEY);
    const allNotes: Note[] = notesJson ? JSON.parse(notesJson) : [];
    return allNotes.filter(note => note.userId === userId);
  } catch (error) {
    console.error('Error getting notes:', error);
    return [];
  }
};

export const saveNote = async (note: Note): Promise<void> => {
  try {
    const notesJson = await AsyncStorage.getItem(NOTES_KEY);
    const allNotes: Note[] = notesJson ? JSON.parse(notesJson) : [];
    allNotes.push(note);
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
  } catch (error) {
    console.error('Error saving note:', error);
    throw error;
  }
};

export const updateNote = async (noteId: string, updates: Partial<Note>): Promise<void> => {
  try {
    const notesJson = await AsyncStorage.getItem(NOTES_KEY);
    const allNotes: Note[] = notesJson ? JSON.parse(notesJson) : [];
    const index = allNotes.findIndex(note => note.id === noteId);
    if (index !== -1) {
      allNotes[index] = { ...allNotes[index], ...updates, updatedAt: new Date().toISOString() };
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
    }
  } catch (error) {
    console.error('Error updating note:', error);
    throw error;
  }
};

export const deleteNote = async (noteId: string): Promise<void> => {
  try {
    const notesJson = await AsyncStorage.getItem(NOTES_KEY);
    const allNotes: Note[] = notesJson ? JSON.parse(notesJson) : [];
    const filteredNotes = allNotes.filter(note => note.id !== noteId);
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filteredNotes));
  } catch (error) {
    console.error('Error deleting note:', error);
    throw error;
  }
};

export const getNoteById = async (noteId: string): Promise<Note | null> => {
  try {
    const notesJson = await AsyncStorage.getItem(NOTES_KEY);
    const allNotes: Note[] = notesJson ? JSON.parse(notesJson) : [];
    return allNotes.find(note => note.id === noteId) || null;
  } catch (error) {
    console.error('Error getting note by ID:', error);
    return null;
  }
};