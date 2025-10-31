document.addEventListener('DOMContentLoaded', async () => {
    const loginSection = document.getElementById('login-section');
    const mainContent = document.getElementById('main-content');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');

    // Initial setup if logged in
    if (sessionStorage.getItem('loggedIn') === 'true') {
        try {
            await initializeApplication();
            loginSection.style.display = 'none';
            mainContent.style.display = 'block';
            showSection('finished-report');
        } catch (error) {
            console.error('Error during initial setup:', error);
            loginError.style.display = 'block';
            loginError.textContent = 'Error loading application. Please refresh or contact support.';
            sessionStorage.removeItem('loggedIn');
        }
    }

    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                sessionStorage.setItem('loggedIn', 'true');
                try {
                    await initializeApplication();
                    loginSection.style.display = 'none';
                    mainContent.style.display = 'block';
                    loginForm.reset();
                    loginError.style.display = 'none';
                    showSection('finished-report');
                } catch (initError) {
                    console.error('Error during application initialization after login:', initError);
                    loginError.style.display = 'block';
                    loginError.textContent = 'Error loading application. Please try again.';
                    sessionStorage.removeItem('loggedIn');
                }
            } else {
                loginError.style.display = 'block';
                loginError.textContent = 'Invalid username or password. Please try again.';
            }
        } catch (error) {
            console.error('Login fetch error:', error);
            loginError.style.display = 'block';
            loginError.textContent = 'Error connecting to server. Please try again.';
        }
    });

    // Logout function
    window.logout = () => {
        sessionStorage.removeItem('loggedIn');
        mainContent.style.display = 'none';
        loginSection.style.display = 'block';
    };

    // Set default date to today
    function setDefaultDate(dateId) {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById(dateId).value = today;
    }

    // Fetch and return data for a given type
    async function fetchDataMaster(type) {
        try {
            const response = await fetch(`/api/${type}`);
            if (!response.ok) throw new Error(`Failed to fetch ${type}: ${response.status} ${response.statusText}`);
            const data = await response.json();
            console.log(`Successfully fetched ${type} data:`, data);
            return data;
        } catch (error) {
            console.error(`Error fetching ${type}:`, error);
            return [];
        }
    }

    // Initialize the entire application with data
    async function initializeApplication() {
        console.log('Initializing application...');
        try {
            await populateDropdowns();
            console.log('Dropdowns populated.');
            await fetchItems();
            console.log('Items table fetched.');
            await fetchColors();
            console.log('Colors table fetched.');
            await fetchSizes();
            console.log('Sizes table fetched.');
            await fetchCutting();
            console.log('Cutting table fetched.');
            await fetchFinished();
            console.log('Finished table fetched.');
            await generateCuttingReport();
            console.log('Cutting report generated.');
            await generateFinishedReport();
            console.log('Finished report generated.');
        } catch (error) {
            console.error('Initialization error:', error);
            throw error;
        }
        console.log('Application initialized.');
    }

    // Populate all dropdowns
    async function populateDropdowns() {
        const items = await fetchDataMaster('items');
        const colors = await fetchDataMaster('colors');
        const sizes = await fetchDataMaster('sizes');

        console.log('Populating dropdowns with items:', items, 'colors:', colors, 'sizes:', sizes);

        ['cutting-item', 'finished-item'].forEach(id => {
            const select = document.getElementById(id);
            select.innerHTML = '<option value="">Select Item</option>';
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item.name;
                option.textContent = item.name;
                select.appendChild(option);
            });
        });

        ['cutting-color', 'finished-color'].forEach(id => {
            const select = document.getElementById(id);
            select.innerHTML = '<option value="">Select Color</option>';
            colors.forEach(color => {
                const option = document.createElement('option');
                option.value = color.name;
                option.textContent = color.name;
                select.appendChild(option);
            });
        });

        ['cutting-size', 'finished-size'].forEach(id => {
            const select = document.getElementById(id);
            select.innerHTML = '<option value="">Select Size</option>';
            sizes.forEach(size => {
                const option = document.createElement('option');
                option.value = size.name;
                option.textContent = size.name;
                select.appendChild(option);
            });
        });

        ['filter-cutting-item', 'filter-finished-item'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '<option value="">All Items</option>';
                items.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.name;
                    option.textContent = item.name;
                    select.appendChild(option);
                });
            }
        });

        ['filter-cutting-color', 'filter-finished-color'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '<option value="">All Colors</option>';
                colors.forEach(color => {
                    const option = document.createElement('option');
                    option.value = color.name;
                    option.textContent = color.name;
                    select.appendChild(option);
                });
            }
        });

        ['filter-cutting-size', 'filter-finished-size'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '<option value="">All Sizes</option>';
                sizes.forEach(size => {
                    const option = document.createElement('option');
                    option.value = size.name;
                    option.textContent = size.name;
                    select.appendChild(option);
                });
            }
        });
    }

    // Show section function
    window.showSection = async (id) => {
        console.log(`Switching to section: ${id}`);
        document.querySelectorAll('.section').forEach(sec => sec.style.display = 'none');
        document.getElementById(id).style.display = 'block';
        await populateDropdowns();
        if (id === 'datamaster') {
            await fetchItems();
            await fetchColors();
            await fetchSizes();
        }
        if (id === 'cutting-entry') {
            await fetchCutting();
            setDefaultDate('cutting-date');
        }
        if (id === 'finished-entry') {
            await fetchFinished();
            setDefaultDate('finished-date');
        }
        if (id === 'cutting-report') await generateCuttingReport();
        if (id === 'finished-report') await generateFinishedReport();
        console.log(`Section ${id} loaded.`);
    };

    window.clearFilters = (type) => {
        console.log(`Clearing filters for ${type} report`);
        [`filter-${type}-item`, `filter-${type}-color`, `filter-${type}-size`].forEach(id => {
            const select = document.getElementById(id);
            if (select) select.value = '';
        });
        if (type === 'cutting') generateCuttingReport();
        else generateFinishedReport();
    };

    const itemsForm = document.getElementById('items-form');
    const itemsTableBody = document.querySelector('#items-table tbody');
    let itemsEditingId = null;

    async function fetchItems() {
        const data = await fetchDataMaster('items');
        console.log('Rendering items table with data:', data);
        renderSingleTable(itemsTableBody, data, 'items');
    }

    function renderSingleTable(body, data, type) {
        body.innerHTML = '';
        if (data.length === 0) {
            body.innerHTML = '<tr><td colspan="2">No records available</td></tr>';
        } else {
            data.forEach((entry, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${entry.name || 'N/A'}</td>
                    <td>
                        <button class="edit-btn" data-index="${index}" data-id="${entry.id}" data-type="${type}">Edit</button>
                        <button class="delete-btn" data-id="${entry.id}" data-type="${type}">Delete</button>
                    </td>
                `;
                body.appendChild(row);
            });
        }
    }

    itemsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = { name: document.getElementById('items-name').value.trim() };
        if (itemsEditingId) entry.id = itemsEditingId;

        const response = await fetch('/api/items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (response.ok) {
            itemsEditingId = null;
            itemsForm.querySelector('button').textContent = 'Add/Update Item';
            itemsForm.reset();
            await fetchItems();
            await populateDropdowns();
        } else {
            console.error('Failed to save item:', await response.text());
        }
    });

    const colorsForm = document.getElementById('colors-form');
    const colorsTableBody = document.querySelector('#colors-table tbody');
    let colorsEditingId = null;

    async function fetchColors() {
        const data = await fetchDataMaster('colors');
        console.log('Rendering colors table with data:', data);
        renderSingleTable(colorsTableBody, data, 'colors');
    }

    colorsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = { name: document.getElementById('colors-name').value.trim() };
        if (colorsEditingId) entry.id = colorsEditingId;

        const response = await fetch('/api/colors', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (response.ok) {
            colorsEditingId = null;
            colorsForm.querySelector('button').textContent = 'Add/Update Color';
            colorsForm.reset();
            await fetchColors();
            await populateDropdowns();
        } else {
            console.error('Failed to save color:', await response.text());
        }
    });

    const sizesForm = document.getElementById('sizes-form');
    const sizesTableBody = document.querySelector('#sizes-table tbody');
    let sizesEditingId = null;

    async function fetchSizes() {
        const data = await fetchDataMaster('sizes');
        console.log('Rendering sizes table with data:', data);
        renderSingleTable(sizesTableBody, data, 'sizes');
    }

    sizesForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = { name: document.getElementById('sizes-name').value.trim() };
        if (sizesEditingId) entry.id = sizesEditingId;

        const response = await fetch('/api/sizes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (response.ok) {
            sizesEditingId = null;
            sizesForm.querySelector('button').textContent = 'Add/Update Size';
            sizesForm.reset();
            await fetchSizes();
            await populateDropdowns();
        } else {
            console.error('Failed to save size:', await response.text());
        }
    });

    const cuttingForm = document.getElementById('cutting-form');
    const cuttingTableBody = document.querySelector('#cutting-table tbody');
    let cuttingEditingId = null;
    let lastCuttingItem = '';
    let lastCuttingColor = '';

    // === CUTTING: Auto-calculate Qty ===
    const cuttingQty = document.getElementById('cutting-qty');
    const cuttingCutPcs = document.getElementById('cutting-cut-pcs-revd');
    const cuttingTknStitch = document.getElementById('cutting-tkn-for-stitch');

    [cuttingCutPcs, cuttingTknStitch].forEach(el => {
        el.addEventListener('input', () => {
            const plus = parseInt(cuttingCutPcs.value) || 0;
            const minus = parseInt(cuttingTknStitch.value) || 0;
            cuttingQty.value = plus - minus;
        });
    });

    async function fetchCutting() {
        const response = await fetch('/api/cutting');
        const data = await response.json();
        console.log('Rendering cutting table with data:', data);
        renderTable(cuttingTableBody, data, 'cutting');
    }

    function renderTable(body, data, type) {
        body.innerHTML = '';
        if (data.length === 0) {
            body.innerHTML = '<tr><td colspan="8">No records available</td></tr>';
        } else {
            data.forEach((entry, index) => {
                const row = document.createElement('tr');
                if (type === 'cutting') {
                    row.innerHTML = `
                        <td>${entry.item || 'N/A'}</td>
                        <td>${entry.color || 'N/A'}</td>
                        <td>${entry.size || 'N/A'}</td>
                        <td>${entry.qty || 0}</td>
                        <td>${entry.cutPcsRevd || ''}</td>
                        <td>${entry.tknForStitch || ''}</td>
                        <td>${entry.date || 'N/A'}</td>
                        <td>
                            <button class="edit-btn" data-index="${index}" data-id="${entry.id}" data-type="${type}">Edit</button>
                            <button class="delete-btn" data-id="${entry.id}" data-type="${type}">Delete</button>
                        </td>
                    `;
                } else {
                    row.innerHTML = `
                        <td>${entry.item || 'N/A'}</td>
                        <td>${entry.color || 'N/A'}</td>
                        <td>${entry.size || 'N/A'}</td>
                        <td>${entry.qty || 0}</td>
                        <td>${entry.addStock || ''}</td>
                        <td>${entry.delivered || ''}</td>
                        <td>${entry.date || 'N/A'}</td>
                        <td>
                            <button class="edit-btn" data-index="${index}" data-id="${entry.id}" data-type="${type}">Edit</button>
                            <button class="delete-btn" data-id="${entry.id}" data-type="${type}">Delete</button>
                        </td>
                    `;
                }
                body.appendChild(row);
            });
        }
    }

    cuttingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = {
            item: document.getElementById('cutting-item').value,
            color: document.getElementById('cutting-color').value,
            size: document.getElementById('cutting-size').value,
            qty: parseInt(cuttingQty.value) || 0,  // ← Use calculated value
            cutPcsRevd: parseInt(document.getElementById('cutting-cut-pcs-revd').value) || 0,
            tknForStitch: parseInt(document.getElementById('cutting-tkn-for-stitch').value) || 0,
            date: document.getElementById('cutting-date').value
        };
        if (cuttingEditingId) entry.id = cuttingEditingId;

        const response = await fetch('/api/cutting', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (response.ok) {
            cuttingEditingId = null;
            cuttingForm.querySelector('button').textContent = 'Add/Update Entry';
            lastCuttingItem = entry.item;
            lastCuttingColor = entry.color;
            document.getElementById('cutting-size').value = '';
            document.getElementById('cutting-cut-pcs-revd').value = '';
            document.getElementById('cutting-tkn-for-stitch').value = '';
            cuttingQty.value = 0;  // Reset Qty
            setDefaultDate('cutting-date');
            await fetchCutting();
        } else {
            console.error('Failed to save cutting entry:', await response.text());
        }
    });

    const finishedForm = document.getElementById('finished-form');
    const finishedTableBody = document.querySelector('#finished-table tbody');
    let finishedEditingId = null;
    let lastFinishedItem = '';
    let lastFinishedColor = '';

    // === FINISHED: Auto-calculate Qty ===
    const finishedQty = document.getElementById('finished-qty');
    const finishedAddStock = document.getElementById('finished-add-stock');
    const finishedDelivered = document.getElementById('finished-delivered');

    [finishedAddStock, finishedDelivered].forEach(el => {
        el.addEventListener('input', () => {
            const plus = parseInt(finishedAddStock.value) || 0;
            const minus = parseInt(finishedDelivered.value) || 0;
            finishedQty.value = plus - minus;
        });
    });

    async function fetchFinished() {
        const response = await fetch('/api/finished');
        const data = await response.json();
        console.log('Rendering finished table with data:', data);
        renderTable(finishedTableBody, data, 'finished');
    }

    finishedForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = {
            item: document.getElementById('finished-item').value,
            color: document.getElementById('finished-color').value,
            size: document.getElementById('finished-size').value,
            qty: parseInt(finishedQty.value) || 0,  // ← Use calculated value
            addStock: parseInt(document.getElementById('finished-add-stock').value) || 0,
            delivered: parseInt(document.getElementById('finished-delivered').value) || 0,
            date: document.getElementById('finished-date').value
        };
        if (finishedEditingId) entry.id = finishedEditingId;

        const response = await fetch('/api/finished', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
        if (response.ok) {
            finishedEditingId = null;
            finishedForm.querySelector('button').textContent = 'Add/Update Entry';
            lastFinishedItem = entry.item;
            lastFinishedColor = entry.color;
            document.getElementById('finished-size').value = '';
            document.getElementById('finished-add-stock').value = '';
            document.getElementById('finished-delivered').value = '';
            finishedQty.value = 0;  // Reset Qty
            setDefaultDate('finished-date');
            await fetchFinished();
        } else {
            console.error('Failed to save finished entry:', await response.text());
        }
    });

    document.addEventListener('click', async (e) => {
        const type = e.target.dataset.type;
        if (!type) return;

        const id = parseInt(e.target.dataset.id);
        const api = `/api/${type}`;

        if (e.target.classList.contains('edit-btn')) {
            const response = await fetch(api);
            const data = await response.json();
            const entry = data.find(e => e.id === id);

            if (type === 'items') {
                document.getElementById('items-name').value = entry.name;
                itemsEditingId = id;
                itemsForm.querySelector('button').textContent = 'Update Item';
            } else if (type === 'colors') {
                document.getElementById('colors-name').value = entry.name;
                colorsEditingId = id;
                colorsForm.querySelector('button').textContent = 'Update Color';
            } else if (type === 'sizes') {
                document.getElementById('sizes-name').value = entry.name;
                sizesEditingId = id;
                sizesForm.querySelector('button').textContent = 'Update Size';
            } else if (type === 'cutting') {
                document.getElementById('cutting-item').value = entry.item;
                document.getElementById('cutting-color').value = entry.color;
                document.getElementById('cutting-size').value = entry.size;
                document.getElementById('cutting-cut-pcs-revd').value = entry.cutPcsRevd;
                document.getElementById('cutting-tkn-for-stitch').value = entry.tknForStitch;
                document.getElementById('cutting-date').value = entry.date;
                cuttingEditingId = id;
                cuttingForm.querySelector('button').textContent = 'Update Entry';
            } else if (type === 'finished') {
                document.getElementById('finished-item').value = entry.item;
                document.getElementById('finished-color').value = entry.color;
                document.getElementById('finished-size').value = entry.size;
                document.getElementById('finished-add-stock').value = entry.addStock;
                document.getElementById('finished-delivered').value = entry.delivered;
                document.getElementById('finished-date').value = entry.date;
                finishedEditingId = id;
                finishedForm.querySelector('button').textContent = 'Update Entry';
            }
        } else if (e.target.classList.contains('delete-btn')) {
            await fetch(`${api}/${id}`, { method: 'DELETE' });
            if (type === 'items') await fetchItems();
            else if (type === 'colors') await fetchColors();
            else if (type === 'sizes') await fetchSizes();
            else if (type === 'cutting') await fetchCutting();
            else await fetchFinished();
            if (['items', 'colors', 'sizes'].includes(type)) await populateDropdowns();
        }
    });

    async function generateCuttingReport() {
        const response = await fetch('/api/cutting');
        let data = await response.json();
        console.log('Cutting report data fetched:', data);
        const items = await fetchDataMaster('items');
        const colors = await fetchDataMaster('colors');
        const sizes = await fetchDataMaster('sizes');

        const filterItem = document.getElementById('filter-cutting-item')?.value || '';
        const filterColor = document.getElementById('filter-cutting-color')?.value || '';
        const filterSize = document.getElementById('filter-cutting-size')?.value || '';

        if (filterItem && filterItem !== 'All Items') data = data.filter(entry => entry.item === filterItem);
        if (filterColor && filterColor !== 'All Colors') data = data.filter(entry => entry.color === filterColor);
        if (filterSize && filterSize !== 'All Sizes') data = data.filter(entry => entry.size === filterSize);

        renderPivotTable('cutting-report-table', data, colors.map(c => c.name));
    }

    async function generateFinishedReport() {
        const response = await fetch('/api/finished');
        let data = await response.json();
        console.log('Finished report data fetched:', data);
        const items = await fetchDataMaster('items');
        const colors = await fetchDataMaster('colors');
        const sizes = await fetchDataMaster('sizes');

        const filterItem = document.getElementById('filter-finished-item')?.value || '';
        const filterColor = document.getElementById('filter-finished-color')?.value || '';
        const filterSize = document.getElementById('filter-finished-size')?.value || '';

        if (filterItem && filterItem !== 'All Items') data = data.filter(entry => entry.item === filterItem);
        if (filterColor && filterColor !== 'All Colors') data = data.filter(entry => entry.color === filterColor);
        if (filterSize && filterSize !== 'All Sizes') data = data.filter(entry => entry.size === filterSize);

        renderPivotTable('finished-report-table', data, colors.map(c => c.name));
    }

    // Auto-apply filters on change
    ['filter-cutting-item', 'filter-cutting-color', 'filter-cutting-size'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', () => generateCuttingReport());
    });

    ['filter-finished-item', 'filter-finished-color', 'filter-finished-size'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', () => generateFinishedReport());
    });

    function renderPivotTable(containerId, data, colors) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        if (data.length === 0) {
            container.innerHTML = '<p>No data available for the selected filters.</p>';
            return;
        }
        const table = document.createElement('table');
        table.classList.add('report-table');

        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        headerRow.innerHTML = '<th>Item</th><th>Size</th>';
        colors.forEach(color => headerRow.innerHTML += `<th>${color}</th>`);
        headerRow.innerHTML += '<th>Grand Total</th>';
        thead.appendChild(headerRow);
        table.appendChild(thead);

        const groups = data.reduce((acc, entry) => {
            const key = `${entry.item || ''}|${entry.size || ''}`;
            if (!acc[key]) acc[key] = { item: entry.item || '', size: entry.size || '', colors: {} };
            acc[key].colors[entry.color || ''] = (acc[key].colors[entry.color || ''] || 0) + (entry.qty || 0);
            return acc;
        }, {});

        const tbody = document.createElement('tbody');
        Object.values(groups).forEach(group => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${group.item}</td><td>${group.size}</td>`;
            let total = 0;

            colors.forEach(color => {
                const val = group.colors[color] || 0;
                total += val;

                let cellContent = val;
                if (val > 0) {
                    cellContent = `<span class="blue-value">${val}</span>`;
                } else if (val < 0) {
                    cellContent = `<span class="red-value">${val}</span>`;
                }
                row.innerHTML += `<td>${cellContent}</td>`;
            });

            // Grand Total
            let totalCell = total;
            if (total > 0) {
                totalCell = `<span class="blue-value">${total}</span>`;
            } else if (total < 0) {
                totalCell = `<span class="red-value">${total}</span>`;
            }
            row.innerHTML += `<td>${totalCell}</td>`;

            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    // Initial load
    if (sessionStorage.getItem('loggedIn') === 'true') {
        await initializeApplication();
        showSection('finished-report');
    }
});