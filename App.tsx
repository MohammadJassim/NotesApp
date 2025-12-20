import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Modal, FlatList, Alert } from 'react-native';
import { Appbar, Button, Menu, Divider, Provider, Checkbox } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FAB } from 'react-native-paper';

const Icon = ({ name, size, color }) => {
  const [fontLoaded, setFontLoaded] = useState(false);

  useEffect(() => {
    async function loadFont() {
      await MaterialIcons.loadFont();
      setFontLoaded(true);
    }
    loadFont();
  }, []);

  return fontLoaded ? (
    <MaterialIcons name={name} size={size} color={color} />
  ) : null;
};


const exampleContent = `• **Milk**
• _Eggs_
• ~~Bread~~
• Cheese

1. **First item**
2. _Second item_
3. ~~Third item~~`;

const createTestListNote = () => {
  const testNote = {
    id: 'test-list',
    title: 'Test List Note',
    content: '• **Milk**\n• _Eggs_\n• ~~Bread~~\n\n1. **First item**\n2. _Second item_\n3. ~~Third item~~',
    time: '12:00 PM',
    date: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  setNotes([...notes, testNote]);
};

const App = () => {
  const [notes, setNotes] = useState([]);
  const [visible, setVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const textInputRef = useRef(null);
  //const [menuVisible, setMenuVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const menuAnchorRef = useRef(null);  
  const [formatMenuVisible, setFormatMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);


  // Load notes from storage on app start
  useEffect(() => {
    loadNotes();
  }, []);


  // Check for duplicate IDs in a separate useEffect
  useEffect(() => {
    const checkDuplicateIDs = () => {
      const ids = notes.map(note => note.id);
      const duplicateIDs = ids.filter((id, index) => ids.indexOf(id) !== index);
      
      if (duplicateIDs.length > 0) {
        console.log('Duplicate IDs found:', duplicateIDs);
        console.log('All notes:', notes);
      }
    };
    
    checkDuplicateIDs();
  }, [notes]);


  const handleMenuToggle = () => {
    setMenuVisible(prev => !prev); // Toggle instead of set true
  };

  // Helper function to ensure valid dates
  const ensureValidDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? new Date().toISOString() : dateString;
    } catch {
      return new Date().toISOString();
    }
  };

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      if (savedNotes) {
        const parsedNotes = JSON.parse(savedNotes);
        
        // Fix any invalid dates
        const validatedNotes = parsedNotes.map(note => ({
          ...note,
          createdAt: ensureValidDate(note.createdAt),
          updatedAt: ensureValidDate(note.updatedAt)
        }));
        
        setNotes(validatedNotes);
      }
    } catch (error) {
      console.error('Failed to load notes', error);
    }
  };  


  // Make sure you also have a save function that saves when notes change
  useEffect(() => {
    const saveNotes = async () => {
      try {
        await AsyncStorage.setItem('notes', JSON.stringify(notes));
      } catch (error) {
        console.error('Failed to save notes', error);
      }
    };

    saveNotes();
  }, [notes]); // This will save notes whenever they change  

  // Use this when loading notes
/*   const loadNotes = async () => {
    useEffect(() => {
      const checkDuplicateIDs = () => {
        const ids = notes.map(note => note.id);
        const duplicateIDs = ids.filter((id, index) => ids.indexOf(id) !== index);
        
        if (duplicateIDs.length > 0) {
          console.log('Duplicate IDs found:', duplicateIDs);
          console.log('All notes:', notes);
        }
      };
      
      checkDuplicateIDs();
    }, [notes]);    
    try {
      const savedNotes = await AsyncStorage.getItem('notes');
      if (savedNotes) {
        const parsedNotes = JSON.parse(savedNotes);
        
        // Fix any invalid dates
        const validatedNotes = parsedNotes.map(note => ({
          ...note,
          createdAt: ensureValidDate(note.createdAt),
          updatedAt: ensureValidDate(note.updatedAt)
        }));
        
        setNotes(validatedNotes);
      }
    } catch (error) {
      console.error('Failed to load notes', error);
    }
  }; */

  const saveNote = async () => {
    try {
      const now = new Date();
      const dateStr = now.toLocaleDateString();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const nanoseconds = (now.getMilliseconds() * 1000000).toString().padStart(9, '0');
      const rand = Math.floor(Math.random() * (100 - 1 + 1)) + 1;  
      const idTimeStr = now.toTimeString().slice(0, 8).replace(/:/g, '-');
        
      if (isNaN(now.getTime())) {
        throw new Error('Invalid date created');
      }
      
      const newNote = {
        id: `${Date.now().toString()}-${idTimeStr}-${nanoseconds}-${rand}`,        
        title: title,
        content: content,
        date: formatDate(new Date()),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: new Date().toISOString(), // This is crucial for sorting
        updatedAt: new Date().toISOString(),
      };
      
      console.log('Saving note with content:', content); // Debug log

      let updatedNotes = [...notes];
      
      if (currentNote) {
        const index = updatedNotes.findIndex(n => n.id === currentNote.id);
        updatedNotes[index] = {
          ...updatedNotes[index],
          title,
          content,
          updatedAt: now.toISOString()
        };
        Alert.alert('Success', 'Note updated successfully!');
      } else {
        updatedNotes.push({
          id: newNote.id, //Date.now().toString(),
          title: newNote.title,
          content: newNote.content ,
          date: dateStr,
          time: timeStr,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        });
        Alert.alert('Success', 'New note created!');
      }
      
      setNotes(updatedNotes);
      await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
      setVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Failed to save note: ' + error.message);
    }
  };

  const newNote = {
    id: Date.now().toString(),
    title: title,
    content: content,
    date: new Date(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };  

  const resetForm = () => {
    setCurrentNote(null);
    setTitle('');
    setContent('');
  };

  const editNote = (note) => {
    setCurrentNote(note);
    setTitle(note.title);
    setContent(note.content);
    setVisible(true);
  };

  const deleteNote = async (noteId) => {
    try {
      const updatedNotes = notes.filter(note => note.id !== noteId);
      setNotes(updatedNotes);
      await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
    } catch (error) {
      console.error('Failed to delete note', error);
    }
  };


  // Utility function to format dates
/*   const formatDate = (dateString: string) => {    
    const date = new Date(dateString);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
  } */

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return 'Unknown Date';
      }
      
      // Format to en-GB (DD Month YYYY)
      return date.toLocaleDateString('en-GB', {
        weekday: 'short', 
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Invalid Date';
    }
  };    


  const renderNotesByDate = (notesToRender) => {
    if (notes.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No notes yet</Text>
          <Text style={styles.emptySubtext}>Create your first note to get started</Text>
        </View>
      );
    }
  
    // Sort all notes by creation date (newest first)
/*     const sortedNotes = [...notes].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    ); */

    const sortedNotes = notesToRender.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );    
  
    // Group by date
    const groupedNotes = sortedNotes.reduce((acc, note) => {
      const dateKey = formatDate(note.createdAt);
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(note);
      return acc;
    }, {});


  // Convert to array and render with ScrollView
 /*  return (
    <ScrollView 
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
    >
      {Object.entries(groupedNotes).map(([date, dateNotes]) => (
        <CollapsibleDateGroup
          key={date}
          date={date}
          notes={dateNotes}
          onEdit={editNote}
          onDelete={deleteNote}
        />
      ))}
    </ScrollView>
  );    */ 
    // Convert to array and render
    return Object.entries(groupedNotes).map(([date, dateNotes]) => (
      <CollapsibleDateGroup
        key={date}
        date={date}
        notes={dateNotes}
        onEdit={editNote}
        onDelete={deleteNote}
      />
    ));
  }; 

  const formatContent = (content, isList, isNumbered) => {
    if (!content) return null;
    
    if (isList) {
      const lines = content.split('\n').filter(line => line.trim() !== '');
      return lines.map((line, index) => (
        <View key={index} style={styles.listItem}>
          <Text>{isNumbered ? `${index + 1}.` : '•'}</Text>
          <Text style={styles.listText}>{line}</Text>
        </View>
      ));
    }
    
    return <Text>{content}</Text>;
  };  


  const applyFormattingToSelection = (formatType) => {    
    if (selection.start === selection.end) {
      Alert.alert('No text selected', 'Please select some text to apply formatting');
      return;
    }
  
    const selectedText = content.substring(selection.start, selection.end);
    console.log('Selected text:', selectedText);
    
    let formattedText = '';
    let newPosition = selection.end;
  
    switch (formatType) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        newPosition += 4; // ** + **
        break;
      case 'italic':
        formattedText = `_${selectedText}_`;
        newPosition += 2; // _ + _
        break;
      case 'strikethrough':
        formattedText = `~~${selectedText}~~`;
        newPosition += 4; // ~~ + ~~
        break;
      default:
        return;
    }
  
    const newContent = 
      content.substring(0, selection.start) + 
      formattedText + 
      content.substring(selection.end);
    
    console.log('New content:', newContent);
    
    setContent(newContent);
    setSelection({ start: newPosition, end: newPosition });
  };


  const doesSelectionHaveFormatting = (content, selection, formatType) => {
    if (selection.start === selection.end) return false;
    
    const selectedText = content.substring(selection.start, selection.end);
    const lines = selectedText.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length === 0) return false;
    
    // Check if ALL non-empty lines have the specified formatting
    const allHaveFormatting = lines.every(line => {
      const trimmedLine = line.trim();
      if (formatType === 'bullet') {
        return trimmedLine.startsWith('•');
      } else {
        return /^\d+\./.test(trimmedLine);
      }
    });
    
    console.log('Formatting detection:', {
      selectedText,
      lines,
      formatType,
      allHaveFormatting
    });
    
    return allHaveFormatting;
  };
  

  const applyListFormatting = (formatType) => {
    console.log('=== SIMPLE & RELIABLE ===');
    
    if (selection.start === selection.end) {
      // Handle cursor position only
      const lines = content.split('\n');
      const beforeCursor = content.substring(0, selection.start);
      const currentLineIndex = beforeCursor.split('\n').length - 1;
      let currentLine = lines[currentLineIndex] || '';
      
      // Remove any existing formatting first
      let newLine = currentLine
        .replace(/^•\s*/, '')
        .replace(/^\d+\.\s*/, '')
        .trimStart();
      
      // Add new formatting if not removing
      if (!currentLine.trim().startsWith('•') && !/\d+\./.test(currentLine.trim())) {
        const marker = formatType === 'bullet' ? '• ' : '1. ';
        newLine = marker + newLine;
      }
      
      lines[currentLineIndex] = newLine;
      const newContent = lines.join('\n');
      setContent(newContent);
      
    } else {
      // Handle selected text - always remove first, then add if needed
      const selectedText = content.substring(selection.start, selection.end);
      const lines = selectedText.split('\n');
      
      // First remove any existing formatting
      let formattedLines = lines.map(line => 
        line.replace(/^•\s*/, '').replace(/^\d+\.\s*/, '').trimStart()
      );
      
      // Then add new formatting if not all lines already had it
      const hadFormatting = lines.some(line => 
        line.trim().startsWith('•') || /^\d+\./.test(line.trim())
      );
      
      if (!hadFormatting) {
        formattedLines = formattedLines.map((line, index) => {
          if (!line.trim()) return line;
          return formatType === 'bullet' 
            ? '• ' + line
            : `${index + 1}. ` + line;
        });
      }
      
      const newContent = 
        content.substring(0, selection.start) + 
        formattedLines.join('\n') + 
        content.substring(selection.end);
      
      setContent(newContent);
    }
  };  


  const applyBulletFormatting = () => {
    console.log('Current selection:', selection);
    console.log('Current content:', content);
  
    if (selection.start === selection.end) {
      // No text selected - insert bullet at cursor position
      const bulletMarker = '• ';
      const newContent = 
        content.substring(0, selection.start) + 
        bulletMarker + 
        content.substring(selection.start);
      
      setContent(newContent);
      setSelection({ 
        start: selection.start + bulletMarker.length, 
        end: selection.start + bulletMarker.length 
      });
    } else {
      // Text is selected - convert selected lines to bullets
      const selectedText = content.substring(selection.start, selection.end);
      const lines = selectedText.split('\n');
      
      const formattedLines = lines.map(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return line; // Keep empty lines
        return `• ${trimmedLine}`;
      });
      
      const newContent = 
        content.substring(0, selection.start) + 
        formattedLines.join('\n') + 
        content.substring(selection.end);
      
      setContent(newContent);
    }
  
    // Refocus the text input
    if (textInputRef.current) {
      textInputRef.current.focus();
    }
  };


  const getLastLine = (text) => {
    const lines = text.split('\n');
    return lines[lines.length - 1] || '';
  };

  
  
  const getCurrentLine = (text, cursorPosition) => {
    const textBeforeCursor = text.substring(0, cursorPosition);
    const lines = textBeforeCursor.split('\n');
    return lines[lines.length - 1] || '';
  };


  //const [selection, setSelection] = useState({ start: 0, end: 0 });
const handleContentChange = (newContent) => {
  // Check if Enter was pressed
  if (newContent.endsWith('\n') && newContent.length > content.length) {
    const lines = newContent.split('\n');
    const currentLineIndex = lines.length - 2;
    const currentLine = lines[currentLineIndex] || '';
    
    // Check if pressing Enter on empty list item
    const isEmptyBullet = currentLine.trim() === '•';
    const isEmptyNumber = /^\d+\.$/.test(currentLine.trim());
    
    if (isEmptyBullet || isEmptyNumber) {
      // Remove the list marker from the empty line
      lines[currentLineIndex] = '';
      setContent(lines.join('\n'));
      return;
    }
    
    // Check if pressing Enter on non-empty list item
    const isBullet = currentLine.trim().startsWith('•');
    const isNumbered = /^\d+\./.test(currentLine.trim());
    
    if (isBullet) {
      setContent(newContent + '• ');
      return;
    }
    
    if (isNumbered) {
      const numberMatch = currentLine.match(/^(\d+)\./);
      setContent(newContent + `${parseInt(numberMatch[1]) + 1}. `);
      return;
    }
  }
  
  setContent(newContent);
};

  // Filter notes based on search query (now includes title and content)
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) {
      return notes;
    }
    
    const query = searchQuery.toLowerCase();
    
    return notes.filter(note => {
      // Search in title (if it exists)
      const titleMatch = note.title && note.title.toLowerCase().includes(query);
      
      // Search in content
      const contentMatch = note.content.toLowerCase().includes(query);
      
      // Return true if either title or content matches
      return titleMatch || contentMatch;
    });
  }, [notes, searchQuery]);

const toggleSearch = () => {
  if (isSearching) {
    setSearchQuery(''); // Clear search when closing
  }
  setIsSearching(!isSearching);
};

  return (
    <Provider>
    <View style={styles.container}>
      {/* Header with Integrated Search */}
      <Appbar.Header>
        <Appbar.Content title="Notes App" />

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>NotesApp</Text>
            <Text style={styles.notesCount}>({filteredNotes.length})</Text>
          </View>
          
          <View style={styles.headerRight}>
            {isSearching ? (
              <View style={styles.searchContainer}>
                <Icon name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChangeText={(text) => {
                    console.log('⌨️ Search input changed:', text);
                    setSearchQuery(text);
                  }}
                  autoFocus={true}
                  clearButtonMode="while-editing"
                />
                <TouchableOpacity onPress={toggleSearch} style={styles.closeButton}>
                  <Icon name="close" size={20} color="#666" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={toggleSearch} style={styles.searchButton}>
                <Icon name="search" size={24} color="#6200ee" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Appbar.Header>


      {/* Notes Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >      
        <View style={styles.notesContainer}>
          {filteredNotes.length === 0 ? (
            <View style={styles.emptyState}>
              {searchQuery ? (
                <>
                  <Icon name="search-off" size={48} color="#ccc" />
                  <Text style={styles.emptyText}>No notes found</Text>
                  <Text style={styles.emptySubtext}>
                    No notes match "{searchQuery}"
                  </Text>
                  <TouchableOpacity 
                    style={styles.clearSearchButton}
                    onPress={() => setSearchQuery('')}
                  >
                    <Text style={styles.clearSearchText}>Clear search</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Icon name="note-add" size={48} color="#ccc" />
                  <Text style={styles.emptyText}>No notes yet</Text>
                  <Text style={styles.emptySubtext}>
                    Tap the + button to create your first note
                  </Text>
                </>
              )}
            </View>
          ) : (
            // Call your render function with filtered notes
            renderNotesByDate(filteredNotes)
          )}
        </View>  
      </ScrollView>    
      
          {/* Floating Add Button */}
          <TouchableOpacity 
            style={styles.floatingButton}
            onPress={() => {
              setMenuVisible(false);
              setVisible(true);
              resetForm();
            }}
          >
            <Icon name="add" size={24} color="white" />
          </TouchableOpacity>        

        <Modal
          animationType="slide"
          transparent={false}
          visible={visible}
          onRequestClose={() => setVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Appbar.Header>
              <Appbar.BackAction onPress={() => setVisible(false)} />
              <Appbar.Content title={currentNote ? "Edit Note" : "Add Note"} />
              <Menu
                visible={formatMenuVisible}
                onDismiss={() => setFormatMenuVisible(false)}
                anchor={
                  <Appbar.Action 
                    icon="format-color-text" 
                    onPress={() => setFormatMenuVisible(true)} 
                    color="#6200EE"
                  />
                }>
              <Menu.Item 
                onPress={() => {
                  applyFormattingToSelection('bold');
                  setFormatMenuVisible(false);
                }} 
                title="Bold" 
              />
                <Divider />
                <Menu.Item 
                  onPress={() => {
                    applyFormattingToSelection('italic');
                    setFormatMenuVisible(false);
                  }} 
                  title="Italic" 
                />
                <Menu.Item 
                  onPress={() => {
                    applyFormattingToSelection('strikethrough');
                    setFormatMenuVisible(false);
                  }} 
                  title="Strikethrough" 
                />                
                       
              </Menu> 

              <Appbar.Action 
                icon="content-save" 
                onPress={saveNote} 
                color="#6200EE"
              />
            </Appbar.Header>

            <View style={styles.modalContent}>
              <TextInput
                style={styles.titleInput} // REMOVE: isBold && styles.boldText
                placeholder="Note Title (optional)"
                value={title}
                onChangeText={setTitle}
              />
              
              <View style={styles.textAreaContainer}>
                <FormatToolbar
                  onFormatSelection={applyFormattingToSelection}
                  onListFormatting={applyListFormatting} // ← Add this new prop
                />

                <RichTextEditor
                  value={content} // Pass parent state
                  onChangeText={handleContentChange} // Pass parent handler
                  onSelectionChange={setSelection} // Pass parent setter
                />

                {/* Ruled lines */}
                {Array.from({ length: 20 }).map((_, i) => (
                  <View key={i} style={styles.line} />
                ))}
              </View>
              
              <Text style={styles.dateTimeText}>
                {currentNote ? 
                  `Last edited: ${new Date(currentNote.updatedAt).toLocaleString()}` : 
                  `Created: ${new Date().toLocaleString()}`
                }
              </Text>
            </View>
          </View>
          {/* Floating Save Button */}
          <TouchableOpacity 
            style={styles.floatingButton}
            onPress={saveNote}
          >
            <Icon name="save" size={24} color="white" />
          </TouchableOpacity>        
            
        </Modal>
      </View>      
    </Provider>
  );
};



const RichTextEditor = ({ value, onChangeText, onSelectionChange }) => {
  const textInputRef = useRef(null);

  return (
    <View style={styles.textInputContainer}>
      {/* Dotted lines background */}
      <View style={styles.linesContainer} pointerEvents="none">
        {Array.from({ length: 20 }).map((_, index) => (
          <View key={index} style={[styles.line, { top: index * 24 + 8 }]} />
        ))}
      </View>
      
      <TextInput
        ref={textInputRef}
        style={[styles.textInput, styles.linedTextInput]} //{styles.textInput}
        multiline
        placeholder="Start typing..."
        value={value}
        onChangeText={onChangeText}
        onSelectionChange={(event) => {
          console.log('Selection:', event.nativeEvent.selection);
          onSelectionChange(event.nativeEvent.selection);
        }}
        textAlignVertical="top"
      />
    </View>
  );
};

const renderFormattedText = (text) => {
  if (!text) return null;

  const parseText = (input, styles = {}) => {
    const elements = [];
    let currentIndex = 0;
    let buffer = '';

    while (currentIndex < input.length) {
      const remaining = input.slice(currentIndex);

      // Check for the earliest formatting marker
      const boldIndex = remaining.indexOf('**');
      const italicIndex = remaining.indexOf('_');
      const strikeIndex = remaining.indexOf('~~');

      // Find the earliest marker
      const markers = [
        { index: boldIndex, type: 'bold', length: 2 },
        { index: italicIndex, type: 'italic', length: 1 },
        { index: strikeIndex, type: 'strike', length: 2 }
      ].filter(marker => marker.index !== -1);

      if (markers.length > 0) {
        const earliestMarker = markers.reduce((earliest, current) => 
          current.index < earliest.index ? current : earliest
        );

        // Add text before the marker
        if (earliestMarker.index > 0) {
          buffer += remaining.slice(0, earliestMarker.index);
        }

        // Push the buffer if it has content
        if (buffer) {
          elements.push(
            <Text key={`${Date.now()}-${elements.length}`} style={styles}>
              {buffer}
            </Text>
          );
          buffer = '';
        }

        // Find the closing marker
        const closingMarker = remaining.indexOf(
          earliestMarker.type === 'bold' ? '**' : 
          earliestMarker.type === 'italic' ? '_' : '~~',
          earliestMarker.index + earliestMarker.length
        );

        if (closingMarker !== -1) {
          // Extract the content between markers
          const contentStart = earliestMarker.index + earliestMarker.length;
          const content = remaining.slice(contentStart, closingMarker);
          
          // Create new style for nested formatting
          const newStyle = {
            ...styles,
            ...(earliestMarker.type === 'bold' && { fontWeight: 'bold' }),
            ...(earliestMarker.type === 'italic' && { fontStyle: 'italic' }),
            ...(earliestMarker.type === 'strike' && { textDecorationLine: 'line-through' })
          };

          // Recursively parse nested formatting
          const nestedElements = parseText(content, newStyle);
          
          elements.push(
            <Text key={`${Date.now()}-${elements.length}`} style={newStyle}>
              {nestedElements}
            </Text>
          );

          currentIndex += closingMarker + earliestMarker.length;
        } else {
          // No closing marker found, treat as regular text
          buffer += remaining.slice(0, earliestMarker.index + earliestMarker.length);
          currentIndex += earliestMarker.index + earliestMarker.length;
        }
      } else {
        // No more markers, add remaining text
        buffer += remaining;
        break;
      }
    }

    // Add any remaining text in buffer
    if (buffer) {
      elements.push(
        <Text key={`${Date.now()}-${elements.length}`} style={styles}>
          {buffer}
        </Text>
      );
    }

    return elements.length === 1 ? elements[0] : elements;
  };

  return <Text>{parseText(text)}</Text>;
};


export const getPlainText = (text) => {
  if (!text) return '';
  
  return text
    .replace(/\*\*/g, '')
    .replace(/_/g, '')
    .replace(/~~/g, '');
};


  const renderFormattedListContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    const listItems = [];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      if (!trimmedLine) return; // Skip empty lines

      // Check for bullet points
      if (trimmedLine.startsWith('•') || trimmedLine.startsWith('- ')) {
        const bullet = '•';
        const itemText = trimmedLine.replace(/^(•|- )\s*/, '');
        
        listItems.push(
          <View key={`bullet-${index}`} style={styles.listItem}>
            <Text style={styles.listBullet}>{bullet}</Text>
            {renderFormattedText(itemText)}
          </View>
        );
      }
      // Check for numbered lists
      else if (/^\d+\./.test(trimmedLine)) {
        const numberMatch = trimmedLine.match(/^(\d+)\./);
        const number = numberMatch ? numberMatch[1] : '1';
        const itemText = trimmedLine.replace(/^\d+\.\s*/, '');
        
        listItems.push(
          <View key={`number-${index}`} style={styles.listItem}>
            <Text style={styles.listNumber}>{number}.</Text>
            {renderFormattedText(itemText)}
          </View>
        );
      }
      // Regular text (not a list item)
      else {
        listItems.push(
          <View key={`text-${index}`} style={styles.listSpacing}>
            {renderFormattedText(trimmedLine)}
          </View>
        );
      }
    });

    return listItems;
  };

  


  const LinedTextInput = ({ 
    value, 
    onChangeText, 
    placeholder, 
    style, 
    isBold, 
    isItalic,
    ...props 
  }) => {
    const lineHeight = 24;
    const [numberOfLines, setNumberOfLines] = useState(20);

    const handleContentSizeChange = (event) => {
      const contentHeight = event.nativeEvent.contentSize.height;
      const visibleLines = Math.ceil(contentHeight / lineHeight);
      setNumberOfLines(Math.max(20, visibleLines + 5));
    };

    return (
      <View style={[styles.textInputContainer, style]}>
        <View style={styles.linesContainer} pointerEvents="none">
          {Array.from({ length: numberOfLines }).map((_, index) => (
            <View 
              key={index} 
              style={[
                styles.line,
                { top: index * lineHeight + 8 }
              ]} 
            />
          ))}
        </View>
        
        <TextInput
          style={[
            styles.textInput,
            isBold && styles.boldText,
            isItalic && styles.italicText,
            { lineHeight: lineHeight }
          ]}
          multiline
          textAlignVertical="top"
          value={value}
          onChangeText={onChangeText}
          onContentSizeChange={handleContentSizeChange}
          placeholder={placeholder}
          {...props}
        />
      </View>
    );
  };

//const displayDate = date === 'Invalid Date' ? 'Recent Notes' : date;

const CollapsibleDateGroup = ({ date, notes, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const displayDate = date === 'Invalid Date' ? 'Recent Notes' : date;

  return (
    <View style={styles.dateGroup}>
      {/* Date header */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.dateHeader}
      >
        <View>
          <Text style={styles.dateText}>{date}</Text>
        </View>
        <Icon 
          name={isExpanded ? 'expand-less' : 'expand-more'} 
          size={24} 
          color="#666" 
        />
      </TouchableOpacity>

      {/* Notes container with proper spacing */}
      {isExpanded && (
        <View style={styles.notesContainer}>
          {notes.map((note, index) => (
            <View key={`${note.id}-${index}`} style={styles.noteCardWrapper}>
              <NoteCard 
                key={note.id}
                note={note}
                onEdit={() => onEdit(note)}
                onDelete={() => onDelete(note.id)}
                style={styles.noteCard} 
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};


const NoteCard = ({ note, onEdit, onDelete, style }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Create a preview with limited characters but keep formatting
  const getPreview = (content, maxLength = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <TouchableOpacity 
      onPress={onEdit}
      style={[styles.noteCard, style]}
      activeOpacity={0.7}
    >
      {/* Note Header */}
      <View style={styles.noteHeader}>
        <Text style={styles.noteTime}>{note.time}</Text>
        <TouchableOpacity 
          onPress={(e) => {
            e.stopPropagation();
            onDelete(note.id);
          }}
          style={styles.deleteButton}
        >
          <Icon name="delete" size={20} color="#888" />
        </TouchableOpacity>
      </View>

      {/* Note Content */}
      {note.title && (
        <Text style={styles.noteTitle} numberOfLines={1}>
          {note.title.replace(/\*\*|\_|~~/g, '')}
        </Text>
      )}      
      
      <View style={styles.noteContent}>
        {isExpanded ? (
          renderFormattedText(note.content)
        ) : (
          <View style={styles.previewContainer}>
            {renderFormattedText(getPreview(note.content))}
          </View>
        )}
      </View>

      {/* Expand/Collapse */}
      <TouchableOpacity 
        onPress={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        style={styles.expandSection}
      >
        <Text style={styles.expandText}>
          {isExpanded ? 'Show less' : 'Show more'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};


  const FormatToolbar = ({
    onFormatSelection,
    onListFormatting
  }) => (
    <View style={styles.toolbar}>
      {/* Text Formatting Buttons */}
      <TouchableOpacity 
        onPress={() => onFormatSelection('bold')}
        style={styles.toolButton}
      >
        <Icon name="format-bold" size={24} color="#333" />
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => onFormatSelection('italic')}
        style={styles.toolButton}
      >
        <Icon name="format-italic" size={24} color="#333" />
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => onFormatSelection('strikethrough')}
        style={styles.toolButton}
      >
        <Icon name="format-strikethrough" size={24} color="#333" />
      </TouchableOpacity>

      <View style={styles.separator} />

      {/* List Formatting Buttons */}
      <TouchableOpacity 
        onPress={() => onListFormatting('bullet')}
        style={styles.toolButton}
      >
        <Icon name="format-list-bulleted" size={24} color="#333" />
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => onListFormatting('number')}
        style={styles.toolButton}
      >
        <Icon name="format-list-numbered" size={24} color="#333" />
      </TouchableOpacity>
    </View>
  );


  const integratedStyles = {
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      backgroundColor: 'white',
      elevation: 2,
    },
    searchContainerIntegrated: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f5f5f5',
      paddingHorizontal: 12,
      borderRadius: 8,
      marginRight: 12,
    },
    searchInputIntegrated: {
      flex: 1,
      paddingVertical: 8,
      fontSize: 16,
      color: '#333',
    },
    notesCount: {
      fontSize: 14,
      fontWeight: '600',
      color: '#6200ee',
      backgroundColor: '#f0e6ff',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
  };  

const styles = StyleSheet.create({  
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600', 
    color: '#000',
    fontFamily: 'sans-serif-medium',
    lineHeight: 24,
    marginBottom: 4,
  },
  noteContent: {
    fontSize: 16,
    fontWeight: '400',
    color: '#000',
    fontFamily: 'Lora',
    lineHeight: 22,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'sans-serif-medium',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },  
  toolbar: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 10,
  },
  toolButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  activeToolButton: {
    backgroundColor: '#f0e6ff',
    borderRadius: 4,
  },
  separator: {
    width: 1,
    backgroundColor: '#ccc',
    marginHorizontal: 8,
  },  
  previewContainer: {
    maxHeight: 40, // Limit height for preview
    overflow: 'hidden',
    fontFamily: 'Roboto',
  },
  notePreview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
    fontFamily: 'serif',
  },  
  content: {
    flex: 1,
    padding: 20,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#ccc',
    fontFamily: 'sans-serif-medium',
  },
  dateGroup: {
    marginBottom: 2,
    fontFamily: 'Roboto',
  },
  dateHeader: {
    padding: 16,
    backgroundColor: '#b0c4de',      
    //opacity: 0.8,      
    // This ensures only the header area is clickable
  },
  notesContainer: {
    // This area should not interfere with header clicks
    marginTop: 6,
    backgroundColor: '#fffaf0',
    //opacity: 0.9,
  },
  debugSection: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
  },
  testButtons: {
    marginTop: 10,
    gap: 5,
  },  
  boldText: {
    fontWeight: 'bold',
  },
  italicText: {
    fontStyle: 'italic',
  },
  strikethroughText: {
    textDecorationLine: 'line-through',
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  listBullet: {
    marginRight: 8,
    fontWeight: 'bold',
    color: '#666',
  },
  listNumber: {
    marginRight: 8,
    fontWeight: 'bold',
    color: '#666',
    minWidth: 20, // Ensure consistent spacing
  },
  listSpacing: {
    marginBottom: 8,
  },
  regularText: {
    marginBottom: 8,
  },  
  dateHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#191970',
    marginLeft: 8,
    fontFamily: 'sans-serif-medium',
  },
  listTextContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  noteCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  noteCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    color: '#334',
    padding: 16, // This provides the inner padding
    marginHorizontal: 8, // This provides the left/right spacing
    marginBottom: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    fontFamily: 'sans-serif-thin',
  },
  noteContentTouchable: {
    flex: 1,
  },
  expandSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
    marginTop: 8,
  },
  deleteButton: {
    padding: 4,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    fontFamily: 'sans-serif-black',
  },
  noteTime: {
    color: '#000',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
  },
  expandIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  expandText: {
    fontSize: 12,
    color: '#0000cd',    
    alignSelf: 'center',
    justifyContent: 'center',
    fontFamily: 'sans-serif-condensed',
  },
  showMoreContainer: {
    alignItems: 'center',
    marginTop: 12,
  },
  
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  
  showMoreText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb', // Blue color
    marginRight: 4,
  },
  
  showMoreIcon: {
    fontSize: 12,
    color: '#2563eb', // Blue color
    fontWeight: 'bold',
  },
  
  // Solution 3: Simple Show More Button
  simpleShowMoreButton: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 20,
  },
  
  simpleShowMoreText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb', // Blue color
    textAlign: 'center',
  },
  
  // Expanded Content
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },  
  listText: {
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
  },
  modalContent: {
    flex: 1,
    padding: 15,
  },
  textAreaContainer: {
    flex: 1,
    position: 'relative',
  },
  textArea: {
    flex: 1,
    fontSize: 16,
    textAlignVertical: 'top',
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  linedTextInput: {
    backgroundColor: 'transparent',
    backgroundImage: 'linear-gradient(to bottom, #e0e0e0 1px, transparent 1px)',
    backgroundSize: '100% 24px', // Match your line height
    padding: 12,
    paddingTop: 8,
    fontSize: 16,
    lineHeight: 24, // Must match backgroundSize line height
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    padding: 12,
    paddingTop: 8,
    textAlignVertical: 'top',
  },  
  titleInput: {
    fontSize: 18,
    marginBottom: 15,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  linesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    borderStyle: 'dotted',
  },
  dateTimeText: {
    marginTop: 10,
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  formatButton: {
    padding: 8,
    marginRight: 8,
  },
  menuItemActive: {
    color: '#6200EE',
    fontWeight: 'bold',
  },   
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  floatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#6200EE',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    zIndex: 100,
  },  
  editorContainer: {
    flex: 1,
    padding: 16,
  },
  preview: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 4,
  },
  previewTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },  
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,    
    elevation: 3,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    fontFamily: 'serif',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  notesCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  headerRight: {
    flex: 1,
    marginLeft: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 0,
  },
  closeButton: {
    padding: 4,
    marginLeft: 8,
  },
  searchButton: {
    padding: 4,
    alignSelf: 'flex-end',
  },
  clearSearchButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  clearSearchText: {
    color: 'white',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200ee',
  },  

});

export default App;