import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Searchbar, Menu, FAB, Card, IconButton, Appbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { getNotes, deleteNote, Note } from '../../utils/storage';
import { useFocusEffect } from '@react-navigation/native';

type SortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [menuVisible, setMenuVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();

  const loadNotes = async () => {
    if (!user) return;
    try {
      const userNotes = await getNotes(user.id);
      setNotes(userNotes);
    } catch (error) {
      console.error('Error loading notes:', error);
      Alert.alert('Error', 'Failed to load notes');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [user])
  );

  useEffect(() => {
    filterAndSortNotes();
  }, [notes, searchQuery, sortOption]);

  const filterAndSortNotes = () => {
    let result = [...notes];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        note => 
          note.title.toLowerCase().includes(query) || 
          note.body.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortOption) {
        case 'date-desc':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'date-asc':
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    setFilteredNotes(result);
  };

  const handleDeleteNote = (noteId: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNote(noteId);
              await loadNotes();
            } catch (error) {
              console.error('Error deleting note:', error);
              Alert.alert('Error', 'Failed to delete note');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotes();
    setRefreshing(false);
  };

  const getSortLabel = () => {
    switch (sortOption) {
      case 'date-desc': return 'Newest First';
      case 'date-asc': return 'Oldest First';
      case 'title-asc': return 'Title A-Z';
      case 'title-desc': return 'Title Z-A';
    }
  };

  const renderNote = ({ item }: { item: Note }) => {
    const preview = item.body.substring(0, 100) + (item.body.length > 100 ? '...' : '');
    
    return (
      <Card style={styles.noteCard} onPress={() => router.push(`/(authenticated)/edit/${item.id}`)}>
        <Card.Content style={styles.cardContent}>
          <View style={styles.noteContent}>
            <View style={styles.textContent}>
              <Text variant="titleMedium" style={styles.noteTitle}>{item.title}</Text>
              <Text variant="bodySmall" style={styles.notePreview}>{preview}</Text>
              <Text variant="bodySmall" style={styles.noteDate}>
                {new Date(item.updatedAt).toLocaleDateString()}
              </Text>
            </View>
            {item.image && (
              <Image source={{ uri: item.image }} style={styles.thumbnail} />
            )}
          </View>
        </Card.Content>
        <Card.Actions>
          <IconButton
            icon="pencil"
            size={20}
            onPress={() => router.push(`/(authenticated)/edit/${item.id}`)}
          />
          <IconButton
            icon="delete"
            size={20}
            onPress={() => handleDeleteNote(item.id)}
          />
        </Card.Actions>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="My Notes" />
        <Appbar.Action icon="logout" onPress={handleLogout} />
      </Appbar.Header>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search notes..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <IconButton
              icon="sort"
              size={24}
              onPress={() => setMenuVisible(true)}
            />
          }
        >
          <Menu.Item
            onPress={() => {
              setSortOption('date-desc');
              setMenuVisible(false);
            }}
            title="Newest First"
            leadingIcon={sortOption === 'date-desc' ? 'check' : undefined}
          />
          <Menu.Item
            onPress={() => {
              setSortOption('date-asc');
              setMenuVisible(false);
            }}
            title="Oldest First"
            leadingIcon={sortOption === 'date-asc' ? 'check' : undefined}
          />
          <Menu.Item
            onPress={() => {
              setSortOption('title-asc');
              setMenuVisible(false);
            }}
            title="Title A-Z"
            leadingIcon={sortOption === 'title-asc' ? 'check' : undefined}
          />
          <Menu.Item
            onPress={() => {
              setSortOption('title-desc');
              setMenuVisible(false);
            }}
            title="Title Z-A"
            leadingIcon={sortOption === 'title-desc' ? 'check' : undefined}
          />
        </Menu>
      </View>

      <Text variant="bodySmall" style={styles.sortLabel}>Sorted by: {getSortLabel()}</Text>

      {filteredNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="titleMedium">No notes found</Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            {searchQuery ? 'Try a different search term' : 'Create your first note!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          renderItem={renderNote}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/(authenticated)/create')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  searchbar: {
    flex: 1,
  },
  sortLabel: {
    paddingHorizontal: 16,
    paddingTop: 8,
    color: '#666',
  },
  listContent: {
    padding: 16,
  },
  noteCard: {
    marginBottom: 12,
    elevation: 2,
  },
  cardContent: {
    paddingBottom: 8,
  },
  noteContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textContent: {
    flex: 1,
    marginRight: 8,
  },
  noteTitle: {
    marginBottom: 4,
    fontWeight: 'bold',
  },
  notePreview: {
    color: '#666',
    marginBottom: 4,
  },
  noteDate: {
    color: '#999',
    fontSize: 12,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptySubtext: {
    marginTop: 8,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});