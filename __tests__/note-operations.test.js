// __tests__/note-operations.test.js
// Pure JavaScript tests - no imports

// Mock note data structure
function createNote(title, content) {
    const now = new Date();
    const nanoseconds = (now.getMilliseconds() * 1000000).toString().padStart(9, '0');
    const rand = Math.floor(Math.random() * (100 - 1 + 1)) + 1;
    const timeStr = `${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}-${now.getSeconds().toString().padStart(2, '0')}-${now.getMilliseconds().toString().padStart(3, '0')}-${nanoseconds}-${rand}`;
    
    return {
      id: `${Date.now().toString()}-${timeStr}`,
      title: title || '',
      content: content || '',
      createdAt: new Date().toISOString(),
      time: new Date().toLocaleTimeString()
    };
  }
  
  // Mock note operations
  class NoteManager {
    constructor() {
      this.notes = [];
    }
  
    addNote(title, content) {
      const note = createNote(title, content);
      this.notes.push(note);
      return note;
    }
  
    deleteNote(noteId) {
      this.notes = this.notes.filter(note => note.id !== noteId);
      return this.notes;
    }
  
    editNote(noteId, updates) {
      this.notes = this.notes.map(note => 
        note.id === noteId ? { ...note, ...updates } : note
      );
      return this.notes.find(note => note.id === noteId);
    }
  
    searchNotes(searchTerm) {
      return this.notes.filter(note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  
    getNotesByDate() {
      const grouped = {};
      this.notes.forEach(note => {
        const date = new Date(note.createdAt).toDateString();
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(note);
      });
      return grouped;
    }
  }
  
  // Test Cases
  test('should create a note with correct structure', () => {
    const note = createNote('Shopping', 'Buy milk and eggs');
    
    expect(note.title).toBe('Shopping');
    expect(note.content).toBe('Buy milk and eggs');
    expect(note).toHaveProperty('id');
    expect(note).toHaveProperty('createdAt');
    expect(note).toHaveProperty('time');
    expect(typeof note.id).toBe('string');
  });
  
  test('should add notes to manager', () => {
    const manager = new NoteManager();
    
    manager.addNote('Work', 'Finish project');
    manager.addNote('Personal', 'Call mom');
    
    expect(manager.notes.length).toBe(2);
    expect(manager.notes[0].title).toBe('Work');
    expect(manager.notes[1].title).toBe('Personal');
  });
  
  test('should delete notes from manager', () => {
    const manager = new NoteManager();
    const note1 = manager.addNote('Note 1', 'Content 1');
    const note2 = manager.addNote('Note 2', 'Content 2');
    
    expect(manager.notes.length).toBe(2);
    
    manager.deleteNote(note1.id);
    expect(manager.notes.length).toBe(1);
    expect(manager.notes[0].title).toBe('Note 2');
  });
  
  test('should edit existing notes', () => {
    const manager = new NoteManager();
    const note = manager.addNote('Old Title', 'Old Content');
    
    const updatedNote = manager.editNote(note.id, {
      title: 'New Title',
      content: 'New Content'
    });
    
    expect(updatedNote.title).toBe('New Title');
    expect(updatedNote.content).toBe('New Content');
    expect(manager.notes[0].title).toBe('New Title');
  });
  
  test('should search notes by text', () => {
    const manager = new NoteManager();
    manager.addNote('Shopping List', 'Milk, eggs, bread');
    manager.addNote('Work Tasks', 'Finish React project');
    manager.addNote('Personal', 'Gym workout');
    
    const results = manager.searchNotes('shopping');
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Shopping List');
    
    const workResults = manager.searchNotes('project');
    expect(workResults.length).toBe(1);
    expect(workResults[0].title).toBe('Work Tasks');
  });
  
  test('should group notes by date', () => {
    const manager = new NoteManager();
    const today = new Date().toDateString();
    
    manager.addNote('Morning', 'Breakfast meeting');
    manager.addNote('Evening', 'Dinner plans');
    
    const grouped = manager.getNotesByDate();
    expect(grouped[today].length).toBe(2);
    expect(Array.isArray(grouped[today])).toBe(true);
  });
  
  test('should handle empty note content', () => {
    const note = createNote('', '');
    expect(note.title).toBe('');
    expect(note.content).toBe('');
  });
  
  test('should handle note with special characters', () => {
    const manager = new NoteManager();
    const note = manager.addNote('Important!', 'Finish by 5:00 PM ⏰');
    
    expect(note.title).toBe('Important!');
    expect(note.content).toBe('Finish by 5:00 PM ⏰');
  });