document.addEventListener('DOMContentLoaded', () => {
    const medicinesGrid = document.getElementById('medicinesGrid');
    const searchInput = document.getElementById('searchInput');
    const cartBtn = document.getElementById('cartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartBadge = document.getElementById('cartBadge');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Modal Elements (Edit)
    const editModal = document.getElementById('editModal');
    const closeEditModalBtn = document.getElementById('closeEditModalBtn');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const overlay = document.getElementById('overlay');

    // Modal Elements (Add)
    const addModal = document.getElementById('addModal');
    const openAddModalBtn = document.getElementById('openAddModalBtn');
    const closeAddModalBtn = document.getElementById('closeAddModalBtn');
    const saveAddBtn = document.getElementById('saveAddBtn');

    // Modal Elements (Image)
    const imageModal = document.getElementById('imageModal');
    const fullImage = document.getElementById('fullImage');
    const closeImageModalBtn = document.getElementById('closeImageModalBtn');

    let medicines = [];
    let cart = [];

    // Fetch medicines
    async function loadMedicines() {
        try {
            const response = await fetch('/api/medicines');
            if (response.ok) {
                medicines = await response.json();
                renderMedicines(medicines);
            } else {
                medicinesGrid.innerHTML = '<p>Error loading medicines.</p>';
            }
        } catch (error) {
            console.error('Failed to fetch:', error);
            // Fallback for UI design without backend or when opened statically
            medicinesGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; color: var(--text-main); background: #fee2e2; padding: 2rem; border-radius: 12px; border: 1px solid #fca5a5;">
                    <h3 style="color: #b91c1c; margin-bottom: 0.5rem;"><i class="fa-solid fa-triangle-exclamation"></i> Server Connection Issue</h3>
                    <p style="margin-bottom: 1rem;">The frontend cannot reach the C++ backend.</p>
                    <p style="font-weight: 500;">If the server is running, make sure you are accessing the app via: <br><br>
                    <a href="http://localhost:8080" style="color: #0369a1; text-decoration: underline; font-size: 1.1rem;">http://localhost:8080</a>
                    <br><br>...instead of opening the file locally.</p>
                </div>
            `;
        }
    }

    function renderMedicines(meds) {
        medicinesGrid.innerHTML = '';
        if (meds.length === 0) {
            medicinesGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem;">No medicines found.</p>';
            return;
        }

        meds.forEach(med => {
            const card = document.createElement('div');
            card.className = 'medicine-card';

            const name = med.name || "Unnamed Medicine";
            const category = med.category || "Uncategorized";
            const desc = med.description || "No description available.";
            const priceVal = (typeof med.price === 'number' && !isNaN(med.price)) ? med.price : 0.00;
            const priceStr = priceVal.toFixed(2);
            const imgUrl = med.image || "https://plus.unsplash.com/premium_photo-1675841457805-49ceefc81412?w=500&auto=format&fit=crop&q=60";

            // Add relative positioning to the card so absolute child elements align to it
            card.style.position = 'relative';

            card.innerHTML = `
                <div class="card-header-actions">
                    <button class="med-options-btn" onclick="toggleOptionsMenu(event, ${med.id})"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                    <div class="med-options-menu" id="options-menu-${med.id}">
                        <button onclick="deleteMedicine(${med.id})"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </div>
                <img src="${imgUrl}" alt="${name}" class="med-image" onclick="openImageModal(this.src)" style="cursor: pointer;" onerror="this.src='https://plus.unsplash.com/premium_photo-1675841457805-49ceefc81412?w=500&auto=format&fit=crop&q=60'">
                <div class="med-category">${category}</div>
                <div class="med-title">${name}</div>
                <div class="med-desc">${desc}</div>
                <div class="med-footer">
                    <div class="med-price">$${priceStr}</div>
                    <div class="med-actions">
                        <button class="edit-btn" onclick="openEditModal(${med.id})"><i class="fa-solid fa-pen"></i></button>
                        <button class="add-btn" onclick="addToCart(${med.id})"><i class="fa-solid fa-plus"></i></button>
                    </div>
                </div>
            </div>
            `;
            medicinesGrid.appendChild(card);
        });
    }

    // Search logic
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = medicines.filter(med =>
            med.name.toLowerCase().includes(query) ||
            med.description.toLowerCase().includes(query) ||
            med.category.toLowerCase().includes(query)
        );
        renderMedicines(filtered);
    });

    // Edit Modal Logic
    window.openEditModal = (id) => {
        const med = medicines.find(m => m.id === id);
        if (!med) return;

        document.getElementById('editMedId').value = med.id;
        document.getElementById('editMedName').value = med.name;
        document.getElementById('editMedCategory').value = med.category;
        document.getElementById('editMedDesc').value = med.description;
        document.getElementById('editMedPrice').value = med.price.toFixed(2);
        document.getElementById('editMedImage').value = med.image;

        editModal.classList.add('active');
        overlay.classList.add('active');
    };

    function closeEditModal() {
        editModal.classList.remove('active');
        overlay.classList.remove('active');
    }

    closeEditModalBtn.addEventListener('click', closeEditModal);

    // Open Add Modal
    openAddModalBtn.addEventListener('click', () => {
        // Clear previous input
        document.getElementById('addMedName').value = '';
        document.getElementById('addMedCategory').value = '';
        document.getElementById('addMedDesc').value = '';
        document.getElementById('addMedPrice').value = '';
        document.getElementById('addMedImage').value = '';

        addModal.classList.add('active');
        overlay.classList.add('active');
    });

    function closeAddModal() {
        addModal.classList.remove('active');
        overlay.classList.remove('active');
    }

    closeAddModalBtn.addEventListener('click', closeAddModal);

    // Image Modal Logic
    window.openImageModal = (src) => {
        fullImage.src = src;
        imageModal.classList.add('active');
        overlay.classList.add('active');
    };

    function closeImageModal() {
        imageModal.classList.remove('active');
        overlay.classList.remove('active');
    }

    closeImageModalBtn.addEventListener('click', closeImageModal);

    overlay.addEventListener('click', () => {
        closeEditModal();
        closeAddModal();
        closeImageModal();
    });

    saveEditBtn.addEventListener('click', async () => {
        const id = parseInt(document.getElementById('editMedId').value);
        const updatedMed = {
            name: document.getElementById('editMedName').value,
            category: document.getElementById('editMedCategory').value,
            description: document.getElementById('editMedDesc').value,
            price: parseFloat(document.getElementById('editMedPrice').value),
            image: document.getElementById('editMedImage').value
        };

        const originalText = saveEditBtn.textContent;
        saveEditBtn.textContent = 'Saving...';
        saveEditBtn.disabled = true;

        try {
            const response = await fetch(`/api/medicines/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedMed)
            });

            if (response.ok) {
                const index = medicines.findIndex(m => m.id === id);
                if (index !== -1) {
                    medicines[index] = { ...medicines[index], ...updatedMed };
                }

                const cartItem = cart.find(i => i.id === id);
                if (cartItem) {
                    cartItem.name = updatedMed.name;
                    cartItem.price = updatedMed.price;
                    cartItem.image = updatedMed.image;
                    updateCartUI();
                }

                // Actually re-render the grid to show the updated medicine card
                renderMedicines(medicines);
                searchInput.dispatchEvent(new Event('input'));
                closeEditModal();
            } else {
                alert('Failed to save changes.');
            }
        } catch (e) {
            alert('Mock success (Server unreachable). Changes applied locally.');
            const index = medicines.findIndex(m => m.id === id);
            if (index !== -1) {
                medicines[index] = { ...medicines[index], ...updatedMed };
            }
            // Update cart locally for mock as well
            const cartItem = cart.find(i => i.id === id);
            if (cartItem) {
                cartItem.name = updatedMed.name;
                cartItem.price = updatedMed.price;
                cartItem.image = updatedMed.image;
                updateCartUI();
            }

            // Re-render the UI grid to show changes without reloading page
            renderMedicines(medicines);
            searchInput.dispatchEvent(new Event('input'));
            closeEditModal();
        } finally {
            saveEditBtn.textContent = originalText;
            saveEditBtn.disabled = false;
        }
    });

    // Save New Medication Logic
    saveAddBtn.addEventListener('click', async () => {
        const title = document.getElementById('addMedName').value;
        const category = document.getElementById('addMedCategory').value;
        const description = document.getElementById('addMedDesc').value;
        const price = parseFloat(document.getElementById('addMedPrice').value);
        const image = document.getElementById('addMedImage').value;

        if (!title || !price || isNaN(price)) {
            alert("Please enter a valid name and price.");
            return;
        }

        const newMed = {
            name: title,
            category: category,
            description: description,
            price: price,
            image: image || "https://images.unsplash.com/photo-1584308666744-24d5e4b2d5cb?auto=format&fit=crop&q=80&w=300"
        };

        const originalText = saveAddBtn.textContent;
        saveAddBtn.textContent = 'Adding...';
        saveAddBtn.disabled = true;

        try {
            const response = await fetch('/api/medicines', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newMed)
            });

            if (response.ok) {
                const addedMed = await response.json();
                medicines.push(addedMed);
                renderMedicines(medicines);
                searchInput.dispatchEvent(new Event('input'));
                closeAddModal();
            } else {
                alert('Failed to add medicine.');
            }
        } catch (e) {
            alert('Mock success (Server unreachable). Added locally.');
            // Assign a random ID for mock
            newMed.id = Date.now();
            medicines.push(newMed);
            renderMedicines(medicines);
            searchInput.dispatchEvent(new Event('input'));
            closeAddModal();
        } finally {
            saveAddBtn.textContent = originalText;
            saveAddBtn.disabled = false;
        }
    });

    // Medicine Options Menu Logic
    window.toggleOptionsMenu = (e, id) => {
        e.stopPropagation();
        const menu = document.getElementById(`options-menu-${id}`);
        // close all other menus
        document.querySelectorAll('.med-options-menu').forEach(m => {
            if (m !== menu) m.classList.remove('show');
        });
        menu.classList.toggle('show');
    };

    // Close options menu when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.med-options-menu').forEach(m => m.classList.remove('show'));
    });

    window.deleteMedicine = async (id) => {
        if (!confirm("Are you sure you want to delete this medicine?")) return;

        try {
            const response = await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
            if (response.ok) {
                medicines = medicines.filter(m => m.id !== id);
                renderMedicines(medicines);
                searchInput.dispatchEvent(new Event('input'));

                // Also remove from cart if present
                cart = cart.filter(i => i.id !== id);
                updateCartUI();
            } else {
                alert('Failed to delete medicine.');
            }
        } catch (e) {
            alert('Mock success (Server unreachable). Deleted locally.');
            medicines = medicines.filter(m => m.id !== id);
            renderMedicines(medicines);
            searchInput.dispatchEvent(new Event('input'));

            cart = cart.filter(i => i.id !== id);
            updateCartUI();
        }
    };

    // Cart Logic
    window.addToCart = (id) => {
        const med = medicines.find(m => m.id === id);
        if (!med) return;

        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...med, quantity: 1 });
        }
        updateCartUI();

        // Brief button animation
        const badge = document.getElementById('cartBadge');
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    };

    window.updateQty = (id, delta) => {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        updateCartUI();
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(i => i.id !== id);
        updateCartUI();
    };

    function updateCartUI() {
        // Update badge
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;

        // Update total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPrice.textContent = `$${total.toFixed(2)}`;

        // Render items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.disabled = false;
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://plus.unsplash.com/premium_photo-1675841457805-49ceefc81412?w=500&auto=format&fit=crop&q=60'">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    </div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `).join('');
        }
    }

    // Checkout
    checkoutBtn.addEventListener('click', async () => {
        if (cart.length === 0) return;

        const originalText = checkoutBtn.textContent;
        checkoutBtn.textContent = 'Processing...';
        checkoutBtn.disabled = true;

        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: cart, total: cart.reduce((s, i) => s + (i.price * i.quantity), 0) })
            });

            if (response.ok) {
                const resData = await response.json();
                alert(resData.message || 'Checkout successful!');
                cart = [];
                updateCartUI();
                toggleCart();
            } else {
                alert('Checkout failed.');
            }
        } catch (e) {
            // Assume success if no backend or error
            alert('Checkout mock success (Server not reachable)');
            cart = [];
            updateCartUI();
            toggleCart();
        } finally {
            checkoutBtn.textContent = originalText;
            checkoutBtn.disabled = false;
        }
    });

    // Sidebar toggles
    function toggleCart() {
        cartSidebar.classList.toggle('open');
        overlay.classList.toggle('active');
    }

    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    overlay.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
        editModal.classList.remove('active');
        overlay.classList.remove('active');
    });

    // Init
    updateCartUI();
    loadMedicines();
});
