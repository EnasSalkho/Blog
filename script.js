let appState = {
    posts: [],
    favorites: JSON.parse(localStorage.getItem('blog_favorites')) || [],
    currentView: 'home', // 'home' | 'favorites' | 'details'
    selectedPostId: null
};

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    updateFavCount();
    router();
});

function setupNavigation() {
    document.getElementById('link-home').addEventListener('click', (e) => { 
        e.preventDefault(); 
        window.location.hash = '#/'; 
    });
    
    document.getElementById('link-favorites').addEventListener('click', (e) => { 
        e.preventDefault(); 
        window.location.hash = '#/favorites'; 
    });

    document.getElementById('btn-back-fav').addEventListener('click', () => {
        window.location.hash = '#/';
    });

    document.getElementById('btn-back-details').addEventListener('click', () => {
        window.location.hash = '#/';
    });
}

function router() {
    const hash = window.location.hash;
    
    if (hash.startsWith('#/post/')) {
        const id = hash.split('/')[2];
        appState.currentView = 'details';
        appState.selectedPostId = id;
    } else if (hash === '#/favorites') {
        appState.currentView = 'favorites';
        appState.selectedPostId = null;
    } else {
        appState.currentView = 'home';
        appState.selectedPostId = null;
    }
    
    renderApp();
}

function renderApp() {

    updateFavCount();

    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => {
        page.classList.remove('show');
        page.classList.add('hide');
    });

    if (appState.currentView === 'home') {
        const homePage = document.getElementById('home-page');
        homePage.classList.remove('hide');
        homePage.classList.add('show');
        renderHomePage();
    } 
    else if (appState.currentView === 'favorites') {
        const favPage = document.getElementById('favorites-page');
        favPage.classList.remove('hide');
        favPage.classList.add('show');
        renderFavoritesPage();
    } 
    else if (appState.currentView === 'details') {
        const detailsPage = document.getElementById('details-page');
        detailsPage.classList.remove('hide');
        detailsPage.classList.add('show');
        renderDetailsPage(appState.selectedPostId);
    }
}

function renderHomePage() {
    const grid = document.getElementById('posts-list');
    
    if (appState.posts.length > 0) {
        populateGrid(grid, appState.posts);
    } else {
        grid.innerHTML = '<p>Fetching Posts from API...</p>';
        fetch('https://dummyjson.com/posts')
            .then(res => res.json())
            .then(data => {
                appState.posts = data.posts;
                populateGrid(grid, appState.posts);
            })
            .catch(err => {
                grid.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
            });
    }
}

function renderFavoritesPage() {
    const grid = document.getElementById('favorites-list');
    
    if (appState.favorites.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center;">No favorite posts added yet.</p>';
    } else {
        populateGrid(grid, appState.favorites);
    }
}

function renderDetailsPage(postId) {
    const container = document.getElementById('post-details-container');
    container.innerHTML = '<p>Loading full post details...</p>';
    
    fetch(`https://dummyjson.com/posts/${postId}`)
        .then(res => res.json())
        .then(post => {
            const isFav = appState.favorites.some(f => f.id == post.id);
            
            container.innerHTML = `
                <div style="background: white; padding: 20px; border-radius: 15px; box-shadow: 1px 1px 5px rgba(0,0,0,0.2);">
                    <h2>${post.title}</h2>
                    <div class="tags" style="margin-bottom: 20px;">
                        ${post.tags ? post.tags.map(tag => `<span class="tag">${tag}</span>`).join('') : ''}
                    </div>
                    <p style="font-size: 16px; line-height: 1.6;">${post.body}</p>
                    <hr style="margin: 20px 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>👍 Likes:</strong> ${post.reactions?.likes || 0} | 
                            <strong>👎 Dislikes:</strong> ${post.reactions?.dislikes || 0}
                        </div>
                        ${isFav 
                            ? `<button class="btn-remove" onclick="toggleFavoriteId(${post.id})">Remove from Favorites</button>` 
                            : `<button class="btn-add" onclick="toggleFavoriteId(${post.id})">Add To Favorite</button>`
                        }
                    </div>
                </div>
            `;
        })
        .catch(err => {
            container.innerHTML = `<p style="color:red;">Failed to load API: ${err.message}</p>`;
        });
}

function populateGrid(gridElement, postItems) {
    gridElement.innerHTML = ''; 
    
    postItems.forEach(post => {
        const card = document.createElement('div');
        card.className = 'post-item';

        card.innerHTML = `
            <div style="cursor: pointer; flex-grow: 1;" onclick="window.location.hash = '#/post/${post.id}'">
                <h3>${post.title}</h3>
                <p>${post.body.substring(0, 80)}...</p>
            </div>
        `;

        const isFav = appState.favorites.some(f => f.id === post.id);
        const actionBtn = document.createElement('button');
        actionBtn.innerText = isFav ? 'Remove from Favorites' : 'Add To Favorite';
        actionBtn.className = isFav ? 'btn-remove' : 'btn-add';
        
        actionBtn.onclick = () => {
            toggleFavorite(post);
            renderApp(); 
        };

        const btnWrapper = document.createElement('div');
        btnWrapper.style.marginBottom = '15px';
        btnWrapper.appendChild(actionBtn);
        card.appendChild(btnWrapper);

        const tagsDiv = document.createElement('div');
        tagsDiv.className = 'tags';
        if (post.tags) {
            post.tags.forEach(tag => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.innerText = tag;
                tagsDiv.appendChild(span);
            });
        }
        card.appendChild(tagsDiv);

        gridElement.appendChild(card);
    });
}

function toggleFavorite(post) {
    const index = appState.favorites.findIndex(f => f.id === post.id);
    if (index > -1) {
        appState.favorites.splice(index, 1);
    } else {
        appState.favorites.push(post);
    }
    localStorage.setItem('blog_favorites', JSON.stringify(appState.favorites));
}

window.toggleFavoriteId = function(id) {
    const post = appState.posts.find(p => p.id == id) || appState.favorites.find(p => p.id == id);
    if (post) {
        toggleFavorite(post);
        renderApp();
    }
};

function updateFavCount() {
    const counter = document.getElementById('fav-count');
    if (counter) {
        counter.innerText = `(${appState.favorites.length})`;
    }
}