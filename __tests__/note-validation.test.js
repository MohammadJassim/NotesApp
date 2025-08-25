// __tests__/note-validation.test.js
// Note validation logic tests

function validateNote(note) {
    const errors = [];
    
    if (!note.title || note.title.trim().length === 0) {
      errors.push('Title is required');
    }
    
    if (!note.content || note.content.trim().length === 0) {
      errors.push('Content is required');
    }
    
    if (note.title && note.title.length > 100) {
      errors.push('Title must be less than 100 characters');
    }
    
    if (note.content && note.content.length > 1000) {
      errors.push('Content must be less than 1000 characters');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  test('should validate note with title and content', () => {
    const note = { title: 'Test', content: 'Content' };
    const result = validateNote(note);
    
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  
  test('should reject note without title', () => {
    const note = { title: '', content: 'Content' };
    const result = validateNote(note);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Title is required');
  });
  
  test('should reject note without content', () => {
    const note = { title: 'Test', content: '' };
    const result = validateNote(note);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Content is required');
  });
  
  test('should reject note with long title', () => {
    const longTitle = 'A'.repeat(101);
    const note = { title: longTitle, content: 'Content' };
    const result = validateNote(note);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Title must be less than 100 characters');
  });
  
  test('should reject note with long content', () => {
    const longContent = 'A'.repeat(1001);
    const note = { title: 'Test', content: longContent };
    const result = validateNote(note);
    
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Content must be less than 1000 characters');
  });