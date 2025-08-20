import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Modal, FlatList, Alert } from 'react-native';
import { Appbar, Button, Menu, Divider, Provider, Checkbox } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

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


const App = () => {
  const [notes, setNotes] = useState([]);
  const [visible, setVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  //const [menuVisible, setMenuVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const menuAnchorRef = useRef(null);  
  const [formatMenuVisible, setFormatMenuVisible] = useState(false);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [isList, setIsList] = useState(false);
  const [isNumbered, setIsNumbered] = useState(false);

  // Load notes from storage on app start
  useEffect(() => {
    loadNotes();
  }, []);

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

// Use this when loading notes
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

  const saveNote = async () => {
    try {
      const now = new Date();
      const dateStr = now.toLocaleDateString();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
      if (isNaN(now.getTime())) {
        throw new Error('Invalid date created');
      }
      
      const newNote = {
        id: Date.now().toString(),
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
          id: newNote.date, //Date.now().toString(),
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
    isBold: isBold,
    isItalic: isItalic,
    isStrikethrough: isStrikethrough,
    isList: isList,
    isNumbered: isNumbered
  };  

  const resetForm = () => {
    setCurrentNote(null);
    setTitle('');
    setContent('');
    setIsBold(false);
    setIsList(false);
    setIsNumbered(false);
  };

  const editNote = (note) => {
    setCurrentNote(note);
    setTitle(note.title);
    setContent(note.content);
    setIsBold(note.isBold || false);
    setIsList(note.isList || false);
    setIsNumbered(note.isNumbered || false);
    setVisible(true);
  };

  const deleteNote = async (id) => {
    try {
      const updatedNotes = notes.filter(note => note.id !== id);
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
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Invalid Date';
    }
  };    

  // Group notes by date
//  const groupedNotes = notes.reduce((acc, note) => {
//    if (!acc[note.date]) {
//      acc[note.date] = [];
//    }
//    acc[note.date].push(note);
//    return acc;
//  }, {});

/*   const renderNotesByDate = () => {
    const groupedNotes = notes.reduce((acc, note) => {
      const dateKey = formatDate(note.createdAt);
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(note);
      return acc;
    }, {});
  
    return Object.entries(groupedNotes)
      .sort(([dateA], [dateB]) => new Date(dateB) - new Date(dateA))
      .map(([date, dateNotes]) => (
        <CollapsibleDateGroup
          key={date}
          date={date}
          notes={dateNotes}
          onEdit={editNote}
          onDelete={deleteNote}
        />
      ));
  }; */

  const renderNotesByDate = () => {
    if (notes.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No notes yet</Text>
          <Text style={styles.emptySubtext}>Create your first note to get started</Text>
        </View>
      );
    }
  
    // Sort all notes by creation date (newest first)
    const sortedNotes = [...notes].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  
    // Group by date
    const groupedNotes = sortedNotes.reduce((acc, note) => {
      const dateKey = formatDate(note.createdAt);
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(note);
      return acc;
    }, {});
  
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

  const [selection, setSelection] = useState({ start: 0, end: 0 });

  const applyFormattingToSelection = (formatType) => {
    if (selection.start === selection.end) return;
  
    const selectedText = content.substring(selection.start, selection.end);
    let formattedText = '';
    let newSelection = { start: selection.start, end: selection.end };
  
    switch (formatType) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        newSelection = { 
          start: selection.start + 2, 
          end: selection.end + 2 
        };
        break;
      case 'italic':
        formattedText = `_${selectedText}_`;
        newSelection = { 
          start: selection.start + 1, 
          end: selection.end + 1 
        };
        break;
      case 'strikethrough':
        formattedText = `~~${selectedText}~~`;
        newSelection = { 
          start: selection.start + 2, 
          end: selection.end + 2 
        };
        break;
    }
  
    const newContent = 
      content.substring(0, selection.start) +
      formattedText +
      content.substring(selection.end);
  
    setContent(newContent);
    // You might need to use a ref to set selection after state update
  };  

  return (
    <Provider>
      <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Notes App" />
          <View ref={menuAnchorRef} collapsable={false}>
            <Appbar.Action 
              icon="menu"
              onPress={handleMenuToggle}
              color="black"
            />
          </View>        
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <Appbar.Action 
              icon="menu" 
              onPress={() => setMenuVisible(true)} 
              color="white"
            />
          }>
          <Menu.Item 
            onPress={() => {
              setMenuVisible(false);
              setVisible(true);
              resetForm();
            }} 
            title="Add Note" 
            leadingIcon={() => <Icon name="add" size={20} />}
          />
          <Menu.Item 
            onPress={() => {
              setMenuVisible(false);
              // Add any view all notes logic here
            }} 
            title="View All Notes"
            leadingIcon={() => <Icon name="list" size={20} />}
          />
        </Menu>
      </Appbar.Header>

      <ScrollView style={styles.container}>
        {renderNotesByDate()}
      </ScrollView>      

{/*         <ScrollView style={styles.content}>
          {Object.entries(groupedNotes).map(([date, dateNotes]) => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{date}</Text>
              {dateNotes.map(note => (
                <TouchableOpacity 
                  key={note.id} 
                  style={styles.noteCard}
                  onPress={() => editNote(note)}
                >
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteTime}>{note.time}</Text>
                    <TouchableOpacity onPress={() => deleteNote(note.id)}>
                      <Icon name="delete" size={20} color="#888" />
                    </TouchableOpacity>
                  </View>
                  {note.title && <Text style={[styles.noteTitle, note.isBold && styles.boldText]}>{note.title}</Text>}
                  <View style={styles.noteContent}>
                    {formatContent(note.content, note.isList, note.isNumbered)}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>
 */}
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
                  />
                }>
                <Menu.Item 
                  onPress={() => {
                    setIsBold(!isBold);
                    setFormatMenuVisible(false);
                  }} 
                  title="Bold" 
                  leadingIcon={isBold ? "check" : undefined}
                />
                <Divider />
                <Menu.Item 
                  onPress={() => {
                    setIsList(!isList);
                    setIsNumbered(false);
                    setFormatMenuVisible(false);
                  }} 
                  title="Bullet List" 
                  leadingIcon={isList && !isNumbered ? "check" : undefined}
                />
                <Menu.Item 
                  onPress={() => {
                    setIsList(true);
                    setIsNumbered(true);
                    setFormatMenuVisible(false);
                  }} 
                  title="Numbered List" 
                  leadingIcon={isNumbered ? "check" : undefined}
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
                style={[styles.titleInput, isBold && styles.boldText]}
                placeholder="Note Title (optional)"
                value={title}
                onChangeText={setTitle}
              />
              
              <View style={styles.textAreaContainer}>
                <FormatToolbar
                  isBold={isBold}
                  setIsBold={setIsBold}
                  isItalic={isItalic}
                  setIsItalic={setIsItalic}
                  isStrikethrough={isStrikethrough}
                  setIsStrikethrough={setIsStrikethrough}
                  isList={isList}
                  setIsList={setIsList}
                  isNumbered={isNumbered}
                  setIsNumbered={setIsNumbered}
                  onFormatSelection={applyFormattingToSelection}
                />

                <RichTextEditor
                  value={content}
                  onChangeText={setContent}
                  onSelectionChange={setSelection}
                />

{/*                 <LinedTextInput
                    value={content}
                    onChangeText={setContent}
                    placeholder="Start typing..."
                    isBold={isBold}
                    isItalic={isItalic}
                    style={[
                      isBold && styles.boldText,
                      isItalic && styles.italicText,
                    ]}
                  /> */}

{/*                 <View style={styles.preview}>
                    <Text style={styles.previewTitle}>Preview:</Text>
                    {isList ? 
                      renderListContent(content, isNumbered, isBold, isItalic, isStrikethrough) :
                      renderFormattedText(content, isBold, isItalic, isStrikethrough)
                    }
                  </View>
                </View>   */}    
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

const RichTextEditor = ({ value, onChangeText, onSelectionChange, isBold, isItalic, isStrikethrough }) => {
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const lineHeight = 24;
  const numberOfLines = Math.max(20, Math.ceil((value?.split('\n').length || 1) + 5));

  const handleSelectionChange = (event) => {
    const { selection } = event.nativeEvent;
    setSelection(selection);
    onSelectionChange(selection);
  };

  return (
    <View style={styles.textInputContainer}>
      {/* Background dotted lines */}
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
      
      {/* TextInput overlay */}
      <TextInput
        style={[
          styles.textInput,
          { lineHeight: lineHeight }
        ]}
        multiline
        textAlignVertical="top"
        value={value}
        onChangeText={onChangeText}
        onSelectionChange={handleSelectionChange}
        placeholder="Start typing..."
      />
    </View>
  );
};

const renderFormattedText = (text) => {
  if (!text) return <Text style={styles.noteText}>No content</Text>;
  if (typeof text !== 'string') return <Text style={styles.noteText}>Invalid content</Text>;

  const elements = [];
  let lastIndex = 0;
  
  // Regex to find formatting patterns
  const regex = /(\*\*.*?\*\*|_.*?_|~~.*?~~)/g;
  let match;
  
  while ((match = regex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      const plainText = text.substring(lastIndex, match.index);
      elements.push(
        <Text key={`plain-${lastIndex}`} style={styles.noteText}>
          {plainText}
        </Text>
      );
    }
    
    // Process the formatted text
    const formattedText = match[0];
    let content = '';
    let style = styles.noteText;
    
    if (formattedText.startsWith('**') && formattedText.endsWith('**')) {
      content = formattedText.slice(2, -2);
      style = [styles.noteText, styles.boldText];
    } else if (formattedText.startsWith('_') && formattedText.endsWith('_')) {
      content = formattedText.slice(1, -1);
      style = [styles.noteText, styles.italicText];
    } else if (formattedText.startsWith('~~') && formattedText.endsWith('~~')) {
      content = formattedText.slice(2, -2);
      style = [styles.noteText, styles.strikethroughText];
    } else {
      content = formattedText; // Fallback
    }
    
    elements.push(
      <Text key={`formatted-${match.index}`} style={style}>
        {content}
      </Text>
    );
    
    lastIndex = match.index + match[0].length;
  }
  
  // Add remaining text
  if (lastIndex < text.length) {
    elements.push(
      <Text key={`remaining-${lastIndex}`} style={styles.noteText}>
        {text.substring(lastIndex)}
      </Text>
    );
  }
  
  return <Text>{elements}</Text>;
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


const CollapsibleDateGroup = ({ date, notes, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Clean the date for display
  const displayDate = date === 'Invalid Date' ? 'Recent Notes' : date;

  return (
    <View style={styles.dateGroup}>
      <TouchableOpacity 
        style={styles.dateHeader} 
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.dateHeaderLeft}>
          <Icon 
            name={isExpanded ? 'keyboard-arrow-down' : 'keyboard-arrow-right'} 
            size={24} 
            color="#666" 
          />
          <Text style={styles.dateText}>{displayDate}</Text>
          <Text style={styles.noteCount}>({notes.length})</Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.notesContainer}>
          {notes.map((note, index) => (
            <NoteCard 
              key={`${note.id}-${index}`} // Ensure unique key
              note={note}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const NoteCard = ({ note, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const renderNoteContent = () => {
    if (isExpanded) {
      // Check if content has list markers
      const hasListMarkers = note.content && (
        note.content.includes('•') ||
        note.content.includes('- ') ||
        /^\d+\./.test(note.content)
      );
      
      if (hasListMarkers) {
        return renderFormattedListContent(note.content);
      } else {
        return renderFormattedText(note.content);
      }
    } else {
      // Preview mode - show plain text without formatting markers
      const previewText = note.content
        ? note.content.replace(/\*\*|\_|~~/g, '')
        : 'No content';
      
      return (
        <Text 
          style={styles.notePreview}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {previewText}
        </Text>
      );
    }
  };

  return (
    <View style={styles.noteCard}>
      {/* REMOVED DEBUG CODE - No red text anymore */}

      <View style={styles.noteHeader}>
        <Text style={styles.noteTime}>{note.time}</Text>
        <TouchableOpacity onPress={() => onDelete(note.id)}>
          <Icon name="delete" size={20} color="#888" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => onEdit(note)} style={styles.noteContentTouchable}>
        {note.title && (
          <Text style={styles.noteTitle} numberOfLines={1}>
            {note.title.replace(/\*\*|\_|~~/g, '')}
          </Text>
        )}

        <View style={styles.noteContent}>
          {renderNoteContent()}
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} style={styles.expandSection}>
        <View style={styles.expandIndicator}>
          <Icon 
            name={isExpanded ? 'expand-less' : 'expand-more'} 
            size={16} 
            color="#666" 
          />
          <Text style={styles.expandText}>
            {isExpanded ? 'Show less' : 'Show more'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const FormatToolbar = ({
  isBold, setIsBold,
  isItalic, setIsItalic,
  isStrikethrough, setIsStrikethrough,
  isList, setIsList,
  isNumbered, setIsNumbered,
  onFormatSelection // New prop for partial formatting
}) => (
  <View style={styles.toolbar}>
    {/* Selection Formatting Buttons */}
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

    {/* Global Formatting Buttons */}
    <TouchableOpacity 
      onPress={() => {
        setIsList(!isList);
        setIsNumbered(false);
      }}
      style={[styles.toolButton, isList && !isNumbered && styles.activeButton]}
    >
      <Icon name="format-list-bulleted" size={24} color={isList && !isNumbered ? '#6200EE' : '#333'} />
    </TouchableOpacity>

    <TouchableOpacity 
      onPress={() => {
        setIsList(true);
        setIsNumbered(!isNumbered);
      }}
      style={[styles.toolButton, isNumbered && styles.activeButton]}
    >
      <Icon name="format-list-numbered" size={24} color={isNumbered ? '#6200EE' : '#333'} />
    </TouchableOpacity>
  </View>
);

/* const renderFormattedText = (text, isBold, isItalic, isStrikethrough) => {
  return (
    <Text style={[
      styles.noteText,
      isBold && styles.boldText,
      isItalic && styles.italicText,
      isStrikethrough && styles.strikethroughText
    ]}>
      {text}
    </Text>
  );
}; */

const renderListContent = (content, isNumbered, isBold, isItalic, isStrikethrough) => {
  if (!content) return null;
  
  return content.split('\n')
    .filter(line => line.trim() !== '')
    .map((line, index) => (
      <View key={index} style={styles.listItem}>
        <Text style={styles.listBullet}>
          {isNumbered ? `${index + 1}.` : '•'}
        </Text>
        {renderFormattedText(line, isBold, isItalic, isStrikethrough)}
      </View>
    ));
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f1f1',
  },
  content: {
    flex: 1,
    padding: 10,
  },
  dateGroup: {
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f9f9f9',
  },
  dateHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  noteCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  notesContainer: {
    paddingHorizontal: 8,
  },
  noteCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    minHeight: 120,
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
  },
  noteTime: {
    color: '#666',
    fontSize: 12,
    fontWeight: '500',
  },
  noteContent: {
    flex: 1,
    marginBottom: 8,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333', // Normal text color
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
  notePreview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },  
  expandIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  expandText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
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
  titleInput: {
    fontSize: 18,
    marginBottom: 15,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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
    position: 'relative',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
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
  textInput: {
    flex: 1,
    fontSize: 16,
    padding: 12,
    paddingTop: 8,
    textAlignVertical: 'top',
    zIndex: 1,
    backgroundColor: 'transparent',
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
    backgroundColor: '#ddd',
    marginHorizontal: 8,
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
  noteTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 6,
    color: '#333',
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

});

export default App;