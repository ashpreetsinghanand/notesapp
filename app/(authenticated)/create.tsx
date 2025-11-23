import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, Image } from 'react-native';
import { TextInput, Button, Appbar, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { saveNote, Note } from '../../utils/storage';
import * as ImagePicker from 'expo-image-picker';

export default function CreateNoteScreen() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const requestPermissions = async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraPermission.status !== 'granted' || mediaLibraryPermission.status !== 'granted') {
      Alert.alert('Permission Required', 'Camera and gallery permissions are required to add images.');
      return false;
    }
    return true;
  };

  const pickImageFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!body.trim()) {
      Alert.alert('Error', 'Please enter note content');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    try {
      const newNote: Note = {
        id: Date.now().toString(),
        userId: user.id,
        title: title.trim(),
        body: body.trim(),
        image: image || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveNote(newNote);
      Alert.alert('Success', 'Note created successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Error saving note:', error);
      Alert.alert('Error', 'Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Add Image',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImageFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Create Note" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TextInput
          label="Title"
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          style={styles.input}
          disabled={loading}
        />

        <TextInput
          label="Note Content"
          value={body}
          onChangeText={setBody}
          mode="outlined"
          multiline
          numberOfLines={10}
          style={[styles.input, styles.bodyInput]}
          disabled={loading}
        />

        <View style={styles.imageSection}>
          <Button
            mode="outlined"
            onPress={showImageOptions}
            style={styles.imageButton}
            icon="camera"
            disabled={loading}
          >
            {image ? 'Change Image' : 'Add Image'}
          </Button>

          {image && (
            <Card style={styles.imageCard}>
              <Card.Content>
                <Image source={{ uri: image }} style={styles.imagePreview} />
                <View style={styles.imageButtonGroup}>
                  <Button 
                    mode="text" 
                    onPress={() => setImage(null)}
                    disabled={loading}
                    style={styles.removeImageButton}
                  >
                    Remove Image
                  </Button>
                </View>
              </Card.Content>
            </Card>
          )}
        </View>

        <View style={styles.actionButtons}>
          <Button
            mode="contained"
            onPress={handleSave}
            style={styles.saveButton}
            loading={loading}
            disabled={loading}
          >
            Save Note
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  input: {
    marginBottom: 16,
  },
  bodyInput: {
    minHeight: 200,
  },
  imageSection: {
    marginVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    paddingVertical: 16,
  },
  imageCard: {
    marginTop: 12,
    marginBottom: 0,
    backgroundColor: '#fff',
  },
  imagePreview: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 12,
  },
  imageButton: {
    marginBottom: 0,
  },
  imageButtonGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  removeImageButton: {
    marginTop: 8,
  },
  actionButtons: {
    marginTop: 20,
    gap: 10,
  },
  saveButton: {
    paddingVertical: 6,
    marginTop: 10,
  },
});