// __tests__/note-filtering.test.js
// Note filtering and sorting tests

function filterNotes(notes, searchTerm = '') {
    if (!searchTerm) return notes;
    
    return notes.filter(note =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  
  function sortNotes(notes, sortBy = 'date', ascending = false) {
    const sorted = [...notes];
    
    sorted.sort((a, b) => {
      if (sortBy === 'date') {
        return ascending 
          ? new Date(a.createdAt) - new Date(b.createdAt)
          : new Date(b.createdAt) - new Date(a.createdAt);
      }
      
      if (sortBy === 'title') {
        return ascending
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      }
      
      return 0;
    });
    
    return sorted;
  }
  
  test('should filter notes by search term', () => {
    const notes = [
      { title: 'Shopping', content: 'Buy groceries' },
      { title: 'Work', content: 'Finish project' },
      { title: 'Personal', content: 'Gym workout' }
    ];
    
    const results = filterNotes(notes, 'shopping');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Shopping');
    
    const workResults = filterNotes(notes, 'project');
    expect(workResults).toHaveLength(1);
    expect(workResults[0].title).toBe('Work');
  });
  
  test('should return all notes for empty search', () => {
    const notes = [
      { title: 'Note 1', content: 'Content 1' },
      { title: 'Note 2', content: 'Content 2' }
    ];
    
    const results = filterNotes(notes, '');
    expect(results).toHaveLength(2);
  });
  
  test('should sort notes by date (newest first)', () => {
    const notes = [
      { title: 'Old', content: 'Content', createdAt: '2023-01-01T00:00:00.000Z' },
      { title: 'New', content: 'Content', createdAt: '2023-12-01T00:00:00.000Z' }
    ];
    
    const sorted = sortNotes(notes, 'date', false);
    expect(sorted[0].title).toBe('New');
    expect(sorted[1].title).toBe('Old');
  });
  
  test('should sort notes by date (oldest first)', () => {
    const notes = [
      { title: 'New', content: 'Content', createdAt: '2023-12-01T00:00:00.000Z' },
      { title: 'Old', content: 'Content', createdAt: '2023-01-01T00:00:00.000Z' }
    ];
    
    const sorted = sortNotes(notes, 'date', true);
    expect(sorted[0].title).toBe('Old');
    expect(sorted[1].title).toBe('New');
  });