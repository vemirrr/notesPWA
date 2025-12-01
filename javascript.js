let folders = JSON.parse(localStorage.getItem('folders') || '[]');
let notes = JSON.parse(localStorage.getItem('notes') || '[]');
let currentFolderId = null;
let currentNoteId = null;
let saveTimeout = null;

// Add default folder if none exist
if (folders.length === 0) {
    folders.push({
        id: 'default',
        name: 'Notes',
        created: Date.now()
    });
    saveFolders();
}

const foldersView = document.getElementById('foldersView');
const notesView = document.getElementById('notesView');
const editorView = document.getElementById('editorView');
const foldersList = document.getElementById('foldersList');
const notesList = document.getElementById('notesList');
const noteEditor = document.getElementById('noteEditor');
const folderTitle = document.getElementById('folderTitle');
const folderModal = document.getElementById('folderModal');
const folderNameInput = document.getElementById('folderNameInput');

function saveFolders() {
    localStorage.setItem('folders', JSON.stringify(folders));
}

function saveNotes() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function renderFolders(filter = '') {
    const filtered = folders.filter(f => 
        f.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (filtered.length === 0) {
        foldersList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📁</div>
                <div class="empty-state-text">No folders yet<br>Tap + to create a folder</div>
            </div>
        `;
        return;
    }

    foldersList.innerHTML = filtered.map(folder => {
        const noteCount = notes.filter(n => n.folderId === folder.id).length;
        return `
            <div class="folder-item" data-id="${folder.id}">
                <div class="folder-icon">📁</div>
                <div class="item-content">
                    <div class="item-title">${folder.name}</div>
                    <div class="item-count">${noteCount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
                </div>
                <button class="delete-action">Delete</button>
            </div>
        `;
    }).join('');
}

function renderNotes(filter = '') {
    const folderNotes = notes.filter(n => n.folderId === currentFolderId);
    const filtered = folderNotes.filter(note => 
        note.content.toLowerCase().includes(filter.toLowerCase())
    );

    if (filtered.length === 0) {
        notesList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <div class="empty-state-text">${filter ? 'No notes found' : 'No notes in this folder<br>Tap + to create a note'}</div>
            </div>
        `;
        return;
    }

    notesList.innerHTML = filtered.map(note => {
        const lines = note.content.split('\n').filter(l => l.trim());
        const title = lines[0] || 'New Note';
        const preview = lines[1] || '';
        const date = new Date(note.updated).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        return `
            <div class="note-item" data-id="${note.id}">
                <div class="note-icon">📝</div>
                <div class="item-content">
                    <div class="item-title">${title}</div>
                    ${preview ? `<div class="note-preview">${preview}</div>` : ''}
                    <div class="note-date">${date}</div>
                </div>
                <button class="delete-action">Delete</button>
            </div>
        `;
    }).join('');
}

function openFolder(folderId) {
    currentFolderId = folderId;
    const folder = folders.find(f => f.id === folderId);
    folderTitle.textContent = folder.name;
    renderNotes();
    
    notesView.classList.remove('hidden-right');
}

function closeFolder() {
    renderFolders(document.getElementById('foldersSearch').value);
    notesView.classList.add('hidden-right');
    setTimeout(() => {
        currentFolderId = null;
        notesView.style.translate = `0px`;
    }, 300);
    document.getElementById('notesSearch').value = '';
}

function openNote(noteId) {
    currentNoteId = noteId;
    const note = notes.find(n => n.id === noteId);
    noteEditor.value = note ? note.content : '';
    
    editorView.classList.remove('hidden-right');
    setTimeout(() => noteEditor.focus(), 300);
}

function closeNote() {
    editorView.classList.add('hidden-right');
    setTimeout(() => {
        currentNoteId = null;
        noteEditor.value = '';
        editorView.style.translate = `0px`;
    }, 300);
    renderNotes(document.getElementById('notesSearch').value);
}

function createNewFolder() {
    folderModal.classList.add('active');
    folderNameInput.value = '';
    folderNameInput.focus();
}

function closeFolderModal() {
    folderModal.classList.remove('active');
}

function createFolder() {
    const name = folderNameInput.value.trim();
    if (!name) return;

    const newFolder = {
        id: Date.now().toString(),
        name: name,
        created: Date.now()
    };
    folders.push(newFolder);
    saveFolders();
    renderFolders();
    closeFolderModal();
}

function deleteFolder(folderId) {
    const folder = folders.find(f => f.id === folderId);
    const noteCount = notes.filter(n => n.folderId === folderId).length;

    if (!confirm(`Delete "${folder.name}" and its ${noteCount} note(s)?`)) {
        return;
    }
    // Delete all notes in the folder
    notes = notes.filter(n => n.folderId !== folderId);
    saveNotes();

    folders = folders.filter(f => f.id !== folderId);
    saveFolders();
    renderFolders();
}

function createNewNote() {
    if (!currentFolderId) return;

    const newNote = {
        id: Date.now().toString(),
        folderId: currentFolderId,
        content: '',
        created: Date.now(),
        updated: Date.now()
    };
    notes.unshift(newNote);
    saveNotes();
    openNote(newNote.id);
}

function deleteCurrentNote() {
    if (!currentNoteId) return;
    if (confirm('Delete this note?')) {
        notes = notes.filter(n => n.id !== currentNoteId);
        saveNotes();
        closeNote();
    }
}

function deleteNote(noteId) {
    if (confirm('Delete this note?')) {
        notes = notes.filter(n => n.id !== noteId);
        saveNotes();
        renderNotes();
    }
}

(function initNavigationSwipes() {
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping = false;

    function handleTouchStart(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isSwiping = false;
    }

    function handleTouchMove(e) {
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;
        const diffX = touchX - touchStartX;
        const diffY = touchY - touchStartY;

        if (diffX <= 20) {
            return;
        }

        if (!editorView.classList.contains('hidden-right')) {
            editorView.style.translate = `${diffX}px`;
        } else if (!notesView.classList.contains('hidden-right')) {
            notesView.style.translate = `${diffX}px`;
        }

        if(diffX > Math.abs(diffY)) {
            isSwiping = true;
        }
    }

    function handleTouchEnd(e) {
        if (!isSwiping) return;
        
        const diffX = e.changedTouches[0].clientX - touchStartX;
        
        // Swipe right (back gesture)
        if (diffX > 30) {
            if (!editorView.classList.contains('hidden-right')) {
                closeNote();
            } else if (!notesView.classList.contains('hidden-right')) {
                closeFolder();
            }
        }
        else {
            notesView.style.translate = `0px`;
            editorView.style.translate = `0px`;
        }
        
        touchStartX = 0;
        touchStartY = 0;
        isSwiping = false;
    }

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
})();

// Swipe to delete folders
(function initFolderSwipes() {
    let swipeState = null;

    foldersList.addEventListener('touchstart', (e) => {
        const item = e.target.closest('.folder-item');
        if (!item) return;

        item.style.transform = 'scale(0.98)';
        item.style.opacity = '0.8';

        swipeState = {
            item: item,
            deleteAction: item.querySelector('.delete-action'),
            startX: e.touches[0].clientX,
            startY: e.touches[0].clientY,
            currentX: e.touches[0].clientX
        };
    }, { passive: true });

    foldersList.addEventListener('touchmove', (e) => {
        if (!swipeState) return;

        swipeState.item.style.transition = 'none';
        swipeState.item.style.transform = 'scale(1)';
        swipeState.item.style.opacity = '1';

        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const diffX = currentX - swipeState.startX;
        const diffY = currentY - swipeState.startY;

        // Only apply transform if horizontal swipe
        if (Math.abs(diffX) > Math.abs(diffY)) {
            swipeState.currentX = currentX;
            
            // Only allow left swipe (negative values)
            const translateX = Math.min(0, Math.max(-100, diffX));
            swipeState.deleteAction.style.width = `${0 - translateX}px`;
            swipeState.deleteAction.style.transition = 'none';
        }
    });

    foldersList.addEventListener('touchend', (e) => {
        if (!swipeState) return;

        swipeState.item.style.transition = 'none';
        swipeState.item.style.transform = 'scale(1)';
        swipeState.item.style.opacity = '1';

        const diffX = swipeState.currentX - swipeState.startX;
        const deleteAction = swipeState.deleteAction;

        deleteAction.style.transition = 'width 0.3s ease';

        // If swiped left more than 60px, show delete button
        if (diffX < -60) {
            deleteAction.style.width = '80px';
        } else {
            deleteAction.style.width = '0px';
        }

        swipeState = null;
    }, { passive: true }); 

    // Close delete actions when clicking elsewhere
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.folder-item')) {
            document.querySelectorAll('.folder-item').forEach(item => {
                const deleteAction = item.querySelector('.delete-action');
                deleteAction.style.width = '0px';
                deleteAction.style.transition = "width 0.2s ease";
            });
        }
    });
})();

// Swipe to delete notes
(function initNotesSwipes() {
    let swipeState = null;

    notesList.addEventListener('touchstart', (e) => {
        const item = e.target.closest('.note-item');
        if (!item) return;

        item.style.transform = 'scale(0.98)';
        item.style.opacity = '0.8';

        swipeState = {
            item: item,
            deleteAction: item.querySelector('.delete-action'),
            startX: e.touches[0].clientX,
            startY: e.touches[0].clientY,
            currentX: e.touches[0].clientX
        };
    }, { passive: true });

    notesList.addEventListener('touchmove', (e) => {
        if (!swipeState) return;

        swipeState.item.style.transition = 'none';
        swipeState.item.style.transform = 'scale(1)';
        swipeState.item.style.opacity = '1';

        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const diffX = currentX - swipeState.startX;
        const diffY = currentY - swipeState.startY;

        // Only apply transform if horizontal swipe
        if (Math.abs(diffX) > Math.abs(diffY)) {
            swipeState.currentX = currentX;
            
            // Only allow left swipe (negative values)
            const translateX = Math.min(0, Math.max(-100, diffX));
            swipeState.deleteAction.style.width = `${0 - translateX}px`;
            swipeState.deleteAction.style.transition = 'none';
        }
    });

    notesList.addEventListener('touchend', (e) => {
        if (!swipeState) return;

        swipeState.item.style.transition = 'none';
        swipeState.item.style.transform = 'scale(1)';
        swipeState.item.style.opacity = '1';

        const diffX = swipeState.currentX - swipeState.startX;
        const deleteAction = swipeState.deleteAction;

        deleteAction.style.transition = 'width 0.3s ease';

        // If swiped left more than 60px, show delete button
        if (diffX < -60) {
            deleteAction.style.width = '80px';
        } else {
            deleteAction.style.width = '0px';
        }

        swipeState = null;
    }, { passive: true }); 

    // Close delete actions when clicking elsewhere
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.note-item')) {
            document.querySelectorAll('.note-item').forEach(item => {
                const deleteAction = item.querySelector('.delete-action');
                deleteAction.style.width = '0px';
                deleteAction.style.transition = "width 0.2s ease";
            });
        }
    });
})();

// Auto-save note content
noteEditor.addEventListener('input', () => {
    if (!currentNoteId) return;
    
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        const note = notes.find(n => n.id === currentNoteId);
        if (note) {
            note.content = noteEditor.value;
            note.updated = Date.now();
            saveNotes();
        }
    }, 500);
});

// Event listeners
document.getElementById('foldersSearch').addEventListener('input', (e) => {
    renderFolders(e.target.value);
});

document.getElementById('notesSearch').addEventListener('input', (e) => {
    renderNotes(e.target.value);
});

document.getElementById('newFolderBtn').addEventListener('click', createNewFolder);
document.getElementById('newNoteBtn').addEventListener('click', createNewNote);
document.getElementById('backToFolders').addEventListener('click', closeFolder);
document.getElementById('backToNotes').addEventListener('click', closeNote);
document.getElementById('deleteBtn').addEventListener('click', deleteCurrentNote);
document.getElementById('cancelFolderBtn').addEventListener('click', closeFolderModal);
document.getElementById('createFolderBtn').addEventListener('click', createFolder);

foldersList.addEventListener('click', (e) => {
    const item = e.target.closest('.folder-item');
    if (e.target.className === 'delete-action') {
        deleteFolder(item.dataset.id);
        return;
    }
    if (!item) return;
    openFolder(item.dataset.id);
});

notesList.addEventListener('click', (e) => {
    const item = e.target.closest('.note-item');
    if (e.target.className === 'delete-action') {
        deleteNote(item.dataset.id);
        return;
    }
    if (!item) return;
    openNote(item.dataset.id);
});

folderNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') createFolder();
});

// Close modal on background click
folderModal.addEventListener('click', (e) => {
    if (e.target === folderModal) closeFolderModal();
});

renderFolders();

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service_worker.js')
      .then((registration) => {
        console.log('ServiceWorker registered successfully:', registration.scope);
      })
      .catch((error) => {
        console.log('ServiceWorker registration failed:', error);
      });
  });
}