/* =========================================================
   1. INITIAL DATA (Stored locally in this browser)
   ========================================================= */
const STORAGE_KEY = "splitBillAppData";
const defaultAppData = {
    members: ["Ali", "Sara", "Hamza"],
    expenses: [
        { id: 1, title: "Student Canteen Lunch", amount: 1500, paidBy: "Ali" },
        { id: 2, title: "Indrive Ride to Campus", amount: 900, paidBy: "Sara" },
        { id: 3, title: "Lab Printouts & Binding", amount: 600, paidBy: "Hamza" }
    ],
    groupLabel: "Weekend Trip Squad",
    theme: "light"
};

function loadAppData() {
    try {
        const storedData = window.localStorage.getItem(STORAGE_KEY);
        if (storedData === null) {
            return { data: defaultAppData, error: "" };
        }

        const data = JSON.parse(storedData);
        const validMembers = Array.isArray(data.members) &&
            data.members.every(function (member) {
                return typeof member === "string" && member.trim() !== "";
            });
        const validExpenses = Array.isArray(data.expenses) &&
            data.expenses.every(function (expense) {
                return expense &&
                    Number.isFinite(expense.id) &&
                    typeof expense.title === "string" &&
                    Number.isFinite(expense.amount) &&
                    expense.amount > 0 &&
                    typeof expense.paidBy === "string";
            });

        if (!data || !validMembers || !validExpenses ||
            typeof data.groupLabel !== "string" ||
            (data.theme !== "light" && data.theme !== "dark")) {
            return {
                data: defaultAppData,
                error: "Saved data could not be read. The default SplitBill data has been loaded."
            };
        }

        return {
            data: {
                members: data.members,
                expenses: data.expenses,
                groupLabel: data.groupLabel,
                theme: data.theme
            },
            error: ""
        };
    } catch (error) {
        return {
            data: defaultAppData,
            error: "Browser storage is unavailable or saved data is invalid. Changes may not persist."
        };
    }
}

const initialAppData = loadAppData();
let members = initialAppData.data.members;
let expenses = initialAppData.data.expenses;
let groupLabel = initialAppData.data.groupLabel;
let appTheme = initialAppData.data.theme;

function saveAppData() {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            members: members,
            expenses: expenses,
            groupLabel: groupLabel,
            theme: appTheme
        }));
        return true;
    } catch (error) {
        showAlertBanner("Could not save changes in this browser. Check your storage settings.");
        return false;
    }
}

/* =========================================================
   2. CUSTOM JAVASCRIPT FUNCTIONS (Lab 08)
   - Uses let & const properly
   - Includes functions with parameters & return values
   ========================================================= */

// Function 1 (Returns a value): Calculates total of all expenses
function calculateTotalExpense() {
    let total = 0;
    for (let i = 0; i < expenses.length; i++) {
        total += expenses[i].amount;
    }
    return total;
}

// Function 2 (Takes parameters & returns a value): Calculates equal share per member
function calculatePerPersonShare(totalAmount, memberCount) {
    if (memberCount === 0) {
        return 0;
    }
    const share = totalAmount / memberCount;
    return Math.round(share);
}

// Function 3 (Takes parameters & returns a boolean): Validates Group Setup Form
function validateGroupForm(groupTitle, adminName, email, password) {
    if (groupTitle === "" || adminName === "" || email === "" || password === "") {
        return "All fields are required. Please fill in every box.";
    }

    // Simple email format check
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        return "Please enter a valid email address (e.g., name@domain.com).";
    }

    // Password minimum 6 characters check
    if (password.length < 6) {
        return "Room passcode must be at least 6 characters long.";
    }

    return "VALID";
}

// Function 4: Updates the UI counters, member list, dropdown, and expense cards
function refreshDashboard(searchQuery = "") {
    const total = calculateTotalExpense();
    const perPerson = calculatePerPersonShare(total, members.length);

    // Update Hero Stat Counters
    $("#heroTotalAmount").text(total.toLocaleString());
    $("#heroPerPerson").text(perPerson.toLocaleString());
    $("#memberCountBadge").text(members.length);

    // Render Members List & Paid-By Dropdown using .append()
    const $memberList = $("#memberList");
    const $paidBySelect = $("#paidBySelect");
    $memberList.empty();
    $paidBySelect.empty();

    members.forEach(function (member, index) {
        $memberList.append(`
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <span><i class="bi bi-person-circle accent-text me-2"></i>${member}</span>
                <button type="button" class="btn btn-sm text-danger remove-member-btn" data-index="${index}" title="Remove member">
                    <i class="bi bi-x-lg"></i>
                </button>
            </li>
        `);

        $paidBySelect.append(`<option value="${member}">${member}</option>`);
    });

    // Filter and Render Expenses using .append()
    const $expenseList = $("#expenseList");
    $expenseList.empty();

    const filteredExpenses = expenses.filter(function (item) {
        return item.title.toLowerCase().includes(searchQuery.toLowerCase());
    });

    $("#visibleCount").text(filteredExpenses.length);

    // Enable or disable Clear All button using .prop()
    $("#clearExpensesBtn").prop("disabled", expenses.length === 0);

    if (filteredExpenses.length === 0) {
        $expenseList.append(`
            <div class="text-center py-4 muted-text">
                <i class="bi bi-receipt fs-3 d-block mb-1"></i>
                No expenses found. Add one above!
            </div>
        `);
        return;
    }

    filteredExpenses.forEach(function (expense) {
        $expenseList.append(`
            <div class="expense-row d-flex justify-content-between align-items-center" data-id="${expense.id}">
                <div>
                    <h6 class="fw-semibold mb-0">${expense.title}</h6>
                    <small class="muted-text">Paid by <strong>${expense.paidBy}</strong></small>
                </div>
                <div class="d-flex align-items-center gap-3">
                    <span class="fw-bold accent-text">Rs. ${expense.amount.toLocaleString()}</span>
                    <button type="button" class="btn btn-sm btn-outline-danger remove-expense-btn" data-id="${expense.id}" title="Delete expense">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `);
    });
}

// Helper function to show banner alert with jQuery fadeIn effect
function showAlertBanner(message) {
    $("#feedbackMessage").text(message);
    $("#feedbackAlert").stop(true, true).fadeIn(250);
}

/* =========================================================
   3. JQUERY DOCUMENT READY, SELECTORS, EVENTS & EFFECTS
   ========================================================= */
$(document).ready(function () {

    // Initial render on page load
    $("html").attr("data-theme", appTheme);
    $("#activeGroupName").text(groupLabel);
    if (appTheme === "dark") {
        $("#themeIcon").removeClass("bi-moon-stars-fill").addClass("bi-sun-fill");
    }
    refreshDashboard();
    if (initialAppData.error) {
        showAlertBanner(initialAppData.error);
    }

    // SELECTOR 1 (Tag Selector): Ensure footer external link opens in a new tab using .attr()
    $("footer a").attr("target", "_blank");

    // SELECTOR 2 (ID Selector) & EVENT 1 (click): Light / Dark Mode Toggle
    $("#themeToggleBtn").on("click", function () {
        const currentTheme = $("html").attr("data-theme");
        const nextTheme = currentTheme === "light" ? "dark" : "light";

        // Update data-theme attribute using .attr()
        $("html").attr("data-theme", nextTheme);
        appTheme = nextTheme;

        // Swap icon class
        if (nextTheme === "dark") {
            $("#themeIcon").removeClass("bi-moon-stars-fill").addClass("bi-sun-fill");
        } else {
            $("#themeIcon").removeClass("bi-sun-fill").addClass("bi-moon-stars-fill");
        }
        saveAppData();
    });

    // EFFECT 1 (.slideToggle): Show/Hide "How It Works" guide
    $("#toggleGuideBtn").on("click", function () {
        $("#howItWorksBox").slideToggle(250);
    });

    // SELECTOR 3 (Class Selector) & EVENT 2 (mouseover / mouseleave): Highlight stat cards
    $(".stat-card").on("mouseover", function () {
        $(this).addClass("stat-card-highlight");
    }).on("mouseleave", function () {
        $(this).removeClass("stat-card-highlight");
    });

    // Close Alert Banner using EFFECT 2 (.fadeOut)
    $("#closeAlertBtn").on("click", function () {
        $("#feedbackAlert").fadeOut(200);
    });

    // Add New Member (.append via refreshDashboard)
    $("#addMemberBtn").on("click", function () {
        const newName = $("#memberNameInput").val().trim();

        if (newName === "") {
            $("#memberError").text("Please enter a friend's name.").show();
            return;
        }

        $("#memberError").hide();
        members.push(newName);
        $("#memberNameInput").val("");
        refreshDashboard($("#searchExpenseInput").val());
        if (saveAppData()) {
            showAlertBanner(newName + " added to the group!");
        }
    });

    // Remove Member dynamically using .remove()
    $(document).on("click", ".remove-member-btn", function () {
        const index = $(this).data("index");
        const removedName = members[index];

        members.splice(index, 1);
        const saved = saveAppData();
        $(this).closest("li").fadeOut(200, function () {
            $(this).remove();
            refreshDashboard($("#searchExpenseInput").val());
        });
        if (saved) {
            showAlertBanner(removedName + " removed from the group.");
        }
    });

    // EVENT 3 (submit): Add New Expense Form
    $("#addExpenseForm").on("submit", function (event) {
        event.preventDefault();

        const title = $("#expenseTitle").val().trim();
        const amount = parseFloat($("#expenseAmount").val());
        const paidBy = $("#paidBySelect").val();

        if (title === "" || isNaN(amount) || amount <= 0) {
            $("#expenseError").text("Enter a valid item name and an amount greater than 0.");
            return;
        }

        if (!paidBy) {
            $("#expenseError").text("Add at least one group member first.");
            return;
        }

        $("#expenseError").text("");

        const newExpense = {
            id: Date.now(),
            title: title,
            amount: amount,
            paidBy: paidBy
        };

        expenses.push(newExpense);
        $("#expenseTitle").val("");
        $("#expenseAmount").val("");
        refreshDashboard($("#searchExpenseInput").val());
        if (saveAppData()) {
            showAlertBanner("Added expense: " + title + " (Rs. " + amount + ")");
        }
    });

    // Remove Expense Item dynamically using .remove()
    $(document).on("click", ".remove-expense-btn", function () {
        const expenseId = $(this).data("id");
        expenses = expenses.filter(function (item) {
            return item.id !== expenseId;
        });
        const saved = saveAppData();

        $(this).closest(".expense-row").fadeOut(200, function () {
            $(this).remove();
            refreshDashboard($("#searchExpenseInput").val());
        });
        if (saved) {
            showAlertBanner("Expense removed.");
        }
    });

    // Clear All Expenses
    $("#clearExpensesBtn").on("click", function () {
        expenses = [];
        refreshDashboard();
        if (saveAppData()) {
            showAlertBanner("All expenses cleared.");
        }
    });

    // EVENT 4 (input): Live Search Filter on Expenses
    $("#searchExpenseInput").on("input", function () {
        const query = $(this).val();
        refreshDashboard(query);
    });

    // Populate Modal Settlement Breakdown on Click
    $("#openModalBtn").on("click", function () {
        const total = calculateTotalExpense();
        const perPerson = calculatePerPersonShare(total, members.length);

        $("#modalTotal").text(total.toLocaleString());
        $("#modalPerPerson").text(perPerson.toLocaleString());

        const $settlementList = $("#settlementList");
        $settlementList.empty();

        if (members.length === 0) {
            $settlementList.append(`<li class="list-group-item muted-text">No members in the group.</li>`);
            return;
        }

        members.forEach(function (member) {
            // Calculate how much this specific member already paid
            let paidByMember = 0;
            expenses.forEach(function (exp) {
                if (exp.paidBy === member) {
                    paidByMember += exp.amount;
                }
            });

            const balance = paidByMember - perPerson;
            let statusBadge = "";

            if (balance > 0) {
                statusBadge = `<span class="badge bg-success-subtle text-success">Gets back Rs. ${balance.toLocaleString()}</span>`;
            } else if (balance < 0) {
                statusBadge = `<span class="badge bg-danger-subtle text-danger">Owes Rs. ${Math.abs(balance).toLocaleString()}</span>`;
            } else {
                statusBadge = `<span class="badge bg-secondary-subtle text-secondary">Settled</span>`;
            }

            $settlementList.append(`
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span><strong>${member}</strong> <small class="muted-text">(Paid Rs. ${paidByMember})</small></span>
                    ${statusBadge}
                </li>
            `);
        });
    });

    // SELECTOR 4 (Attribute Selector) & Form Validation (Lab 08)
    $("#groupSetupForm").on("submit", function (event) {
        event.preventDefault(); // Stop page reload

        const groupTitle = $("#groupTitleInput").val().trim();
        const adminName = $("#adminNameInput").val().trim();
        const email = $("#adminEmailInput").val().trim();
        const password = $("#roomPasswordInput").val();

        const validationResult = validateGroupForm(groupTitle, adminName, email, password);

        if (validationResult !== "VALID") {
            // Highlight empty required inputs using attribute selector
            $("input[required]").each(function () {
                if ($(this).val().trim() === "") {
                    $(this).addClass("is-invalid");
                } else {
                    $(this).removeClass("is-invalid");
                }
            });

            // EFFECT 3 (.show): Display clear on-page error message
            $("#formValidationError").text(validationResult).show();
            return;
        }

        // Clear errors and update group title on success
        $("input[required]").removeClass("is-invalid");
        $("#formValidationError").hide();
        groupLabel = groupTitle + " (Admin: " + adminName + ")";
        $("#activeGroupName").text(groupLabel);
        if (saveAppData()) {
            showAlertBanner("Group room '" + groupTitle + "' saved in this browser.");
        }
    });

});