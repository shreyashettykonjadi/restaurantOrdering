const menuArray = [
    { name: "Pizza", ingredients: ["pepperoni", "mushroom", "mozzarella"], id: 0, price: 14, emoji: "🍕" },
    { name: "Hamburger", ingredients: ["beef", "cheese", "lettuce"], id: 1, price: 12, emoji: "🍔" },
    { name: "Beer", ingredients: ["grain, hops, yeast, water"], id: 2, price: 12, emoji: "🍺" }
]

let cart = {}

document.addEventListener("DOMContentLoaded", initApp)

function initApp() {
    renderMenu()
    setupEvents()
}

/* =========================
    MENU RENDERING
========================= */

function renderMenu() {
    const container = document.getElementById("menu-container")

    container.innerHTML = menuArray.map(item => {
        const qty = cart[item.id] || 0

        return `
            <div class="menu-item">
                <div class="menu-left">
                    <div class="menu-emoji">${item.emoji}</div>
                    <div class="menu-details">
                        <h3>${item.name}</h3>
                        <p>${item.ingredients.join(", ")}</p>
                    </div>
                </div>

                <div class="menu-right">
                    <div class="menu-price">$${item.price}</div>
                    ${
                        qty === 0 
                        ? `<button class="btn-add" data-add="${item.id}">+</button>` 
                        : `
                            <div class="item-controls">
                                <button class="btn-remove" data-remove="${item.id}">−</button>
                                <span class="quantity-badge">${qty}</span>
                                <button class="btn-add" data-add="${item.id}">+</button>
                            </div>
                        `
                    }
                </div>
            </div>
        `
    }).join("")
}

/* =========================
    CART LOGIC
========================= */

function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1
    updateUI()
}

function removeFromCart(id) {
    if (!cart[id]) return

    if (cart[id] === 1) {
        delete cart[id]
    } else {
        cart[id]--
    }

    updateUI()
}

function removeItemCompletely(id) {
    delete cart[id]
    updateUI()
}

/* =========================
    ORDER RENDERING
========================= */

function renderOrder() {
    const orderSection = document.getElementById("order-section")
    const orderItems = document.getElementById("order-items")
    const totalPrice = document.getElementById("total-price")

    if (Object.keys(cart).length === 0) {
        orderSection.classList.remove("active")
        return
    }

    orderSection.classList.add("active")

    let total = 0
    let html = ""

    Object.entries(cart).forEach(([id, qty]) => {
        const item = menuArray.find(m => m.id == id)
        const itemTotal = item.price * qty
        total += itemTotal

        html += `
            <div class="order-item">
                <div class="order-item-name">
                    ${item.name} ${qty > 1 ? `(x${qty})` : ""}
                    <button class="btn-remove-order" data-delete="${id}">remove</button>
                </div>
                <div class="order-item-price">$${itemTotal}</div>
            </div>
        `
    })

    orderItems.innerHTML = html
    totalPrice.textContent = `$${total}`
}

function updateUI() {
    renderMenu()
    renderOrder()
}

/* =========================
    EVENTS
========================= */

function setupEvents() {
    document.body.addEventListener("click", e => {

        if (e.target.dataset.add) {
            addToCart(e.target.dataset.add)
        }

        if (e.target.dataset.remove) {
            removeFromCart(e.target.dataset.remove)
        }

        if (e.target.dataset.delete) {
            removeItemCompletely(e.target.dataset.delete)
        }

        if (e.target.id === "btn-complete") {
            openModal()
        }

        if (e.target.id === "payment-modal") {
            closeModal()
        }
    })

    document.addEventListener("input", formatCardNumber)
}

/* =========================
    PAYMENT MODAL
========================= */

function openModal() {
    document.getElementById("payment-modal").classList.add("active")
}

function closeModal() {
    document.getElementById("payment-modal").classList.remove("active")
}

document.getElementById("payment-form").addEventListener("submit", handlePayment)

function handlePayment(e) {
    e.preventDefault()

    const name = document.getElementById("card-name").value
    const modalContent = document.querySelector(".modal-content")

    modalContent.innerHTML = `
        <div class="success-message">
            <h2>Thanks, ${name}! Your order is on its way! 🚀</h2>
        </div>
    `

    setTimeout(resetPayment, 2000)
}

function resetPayment() {
    cart = {}
    updateUI()

    const modalContent = document.querySelector(".modal-content")
    modalContent.innerHTML = `
        <div class="modal-header">Enter card details</div>
        <form id="payment-form">
            <input type="text" id="card-name" placeholder="Enter your name" required>
            <input type="text" id="card-number" placeholder="Enter card number" maxlength="19" required>
            <input type="text" id="card-cvv" placeholder="Enter CVV" maxlength="3" required>
            <button type="submit" class="btn-pay">Pay</button>
        </form>
    `

    document.getElementById("payment-form").addEventListener("submit", handlePayment)
    closeModal()
}

/* =========================
    FORMATTING
========================= */

function formatCardNumber(e) {
    if (e.target.id !== "card-number") return

    let value = e.target.value.replace(/\D/g, "").substring(0, 16)
    e.target.value = value.replace(/(.{4})/g, "$1 ").trim()
}
