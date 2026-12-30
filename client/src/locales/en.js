export default {
    errorPages: {
        notFoundTitle: "Page not found",
        notFoundDescription: "The page you are looking for does not exist or the address has changed.",
        forbiddenTitle: "Access denied",
        forbiddenDescription: "You do not have permission to access this page or resource. Please contact an administrator if you believe this is a mistake.",
        backToDashboard: "Back to Dashboard"
    },
    settings: {
        title: "Settings",
        description: "Manage your application preferences.",
        notifications: "Notifications",
        notificationsDescription: "Choose which notifications you want to receive.",
        enableNotifications: "Enable notifications",
        enableNotificationsDescription: "Receive notifications from your projects.",
        taskAssigned: "Task assigned",
        taskAssignedDescription: "Notify me when a task is assigned to me.",
        taskUpdated: "Task updated",
        taskUpdatedDescription: "Notify me when one of my tasks is updated.",
        projectNotifications: "Project notifications",
        projectNotificationsDescription: "Receive project-related notifications.",
        theme: "Theme",
        themeDescription: "Choose how the application looks.",
        language: "Language",
        languageDescription: "Choose the application language.",
        accountSettings: "Account Settings",
        accountDescription: "Manage your account.",
        goToProfile: "Go to Profile",
        logout: "Logout",
        light: "Light",
        dark: "Dark",
        vietnamese: "Tiếng Việt",
        english: "English",
        save: "Save Settings",
        saved: "Settings saved successfully."
    },
    auth: {
        layout: {
            headline: "Manage work, simply",
            description: "Track tasks, share progress, and keep everything clear in one place.",
            featureProjects: "Track projects with clear, manageable steps.",
            featureTeam: "Keep everyone on the same page.",
            featureStart: "Sign in or register to get started."
        },
        login: {
            title: "Welcome back",
            description: "Sign in to continue managing your tasks.",
            stayOrganized: "Stay organized",
            stayOrganizedDesc: "Access your projects, tasks, and team updates in one place.",
            email: "Email",
            password: "Password",
            enterEmail: "Enter your email",
            enterPassword: "Enter your password",
            signingIn: "Signing In...",
            signIn: "Sign In",
            noAccount: "Don't have an account?",
            register: "Register",
            show: "Show",
            hide: "Hide",
            emailRequired: "Email is required",
            emailInvalid: "Email is invalid",
            passwordRequired: "Password is required",
            invalidCredentials: "Incorrect email or password.",
            loginFailed: "Login failed.",
            successTitle: "Login successful",
            successMessage: "You have successfully logged in. Going to the main page now.",
            demoAccounts: "Sample and demo accounts",
            demoAccountsDescription: "Choose an account to fill in the sign-in credentials.",
            useAccount: "Use",
            roles: {
                owner: "Owner",
                admin: "Admin",
                member: "Member"
            }
        },
        register: {
            title: "Create an account",
            description: "Join Agile Task Manager and organize your work effortlessly.",
            whyJoin: "Why join?",
            whyJoinDesc: "Create projects, manage tasks, and keep your team aligned.",
            name: "Name",
            email: "Email",
            password: "Password",
            confirmPassword: "Confirm Password",
            enterName: "Enter your name",
            enterEmail: "Enter your email",
            enterPassword: "Enter your password",
            confirmYourPassword: "Confirm your password",
            registering: "Registering...",
            register: "Register",
            haveAccount: "Already have an account?",
            login: "Login",
            nameRequired: "Name is required",
            emailRequired: "Email is required",
            emailInvalid: "Email is invalid",
            passwordRequired: "Password is required",
            passwordMinLength: "Password must be at least 6 characters",
            confirmPasswordRequired: "Confirm password is required",
            passwordMismatch: "Passwords do not match",
            registrationFailed: "Registration failed. Please try again.",
            successTitle: "Registration successful",
            successMessage: "Your account has been created. You can login now."
        }
    },
    taskDetail: {
        taskDetails: "TASK DETAILS",
        taskNumber: "Task",
        expand: "Expand task details",
        restore: "Restore task details",
        expandTitle: "Expand",
        restoreTitle: "Restore size",
        close: "Close task details",
        description: "Description",
        noDescription: "No description provided.",
        information: "Task Information",
        priority: "Priority",
        storyPoint: "Story Point",
        assignee: "Assignee",
        unassigned: "Unassigned",
        deadline: "Deadline",
        noDeadline: "No deadline",
        priorityValues: {
            high: "High",
            medium: "Medium",
            low: "Low"
        },
        attachments: "Attachments",
        attachmentsDescription: "Files attached to this task",
        uploading: "Uploading...",
        uploadFile: "Upload File",
        loadingAttachments: "Loading attachments...",
        noAttachments: "No attachments yet.",
        unknownType: "Unknown type",
        unknownSize: "Unknown size",
        uploadedBy: "Uploaded by",
        unknownUser: "Unknown User",
        open: "Open",
        download: "Download",
        comments: "Comments",
        loadingComments: "Loading comments...",
        noComments: "No comments yet.",
        edit: "Edit",
        delete: "Delete",
        saving: "Saving...",
        save: "Save",
        cancel: "Cancel",
        writeComment: "Write a comment...",
        posting: "Posting...",
        comment: "Comment",
        history: "History",
        loadingHistory: "Loading history...",
        noHistory: "No history yet.",
        loadMoreHistory: "Load more history",
        showingHistory: "Showing",
        system: "System",
        changedFrom: "changed from",
        changedTo: "to",
        empty: "empty",
        historyFields: {
            title: "title",
            description: "description",
            priority: "priority",
            assignee: "assignee",
            dueDate: "deadline",
            column: "column",
            Attachment: "attachment"
        },
        deleteCommentConfirmation: "Are you sure you want to delete this comment?",
        deleteAttachmentConfirmation: "Are you sure you want to delete this attachment?",
        uploadAttachmentFailed: "Failed to upload attachment.",
        dependency: {
            title: "Task Dependencies",
            blockedTitle: "This task is blocked",
            incompleteCountLabel: "Tasks that must be completed first:",
            completed: "Completed",
            notCompleted: "Incomplete",
            noTasks: "No tasks yet.",
            removeRelationship: "Remove dependency relationship",
            loading: "Loading dependencies...",
            loadFailed: "Could not load dependencies.",
            loadTasksFailed: "Could not load project tasks.",
            selectTask: "Select a task to create a dependency.",
            addFailed: "Could not add dependency.",
            deleteFailed: "Could not remove dependency.",
            blockedByTitle: "Blocked by",
            blockedByDescription: "Tasks that must be completed before this task.",
            blockingTitle: "Blocking",
            blockingDescription: "Tasks waiting for this task to be completed.",
            addTitle: "Add a dependency",
            addDescription: "Choose a task that must be completed before this task.",
            loadingTasks: "Loading tasks...",
            searchTasks: "Search tasks by name...",
            add: "Add",
            adding: "Adding...",
            noMatchingTask: "No matching tasks found.",
            noColumn: "No column",
            selectedTask: "Selected task",
            deleteTitle: "Remove dependency?",
            deleteDescription: "This only removes the dependency link; it does not delete the task.",
            deleting: "Removing...",
            deleteLink: "Remove link"
        }
    },
    dashboard: {
        title: "Dashboard",
        overview: "Overview",
        keepOnTrack: "Keep your delivery on track",
        monitorHealth: "Monitor project health, sprint activity, and outstanding work from one place.",
        totalProjects: "Total Projects",
        projectsInWorkspace: "Projects currently in your workspace",
        activeSprints: "Active Sprints",
        assignedTasks: "Assigned Tasks",
        assignedAcross: "Assigned across active work",
        overdueTasks: "Overdue Tasks",
        needsAttention: "Needs immediate attention",
        progressChart: "Progress Chart",
        currentDeliveryStatus: "Current delivery status",
        recentActivity: "Recent Activity",
        noProjectsYet: "No projects yet",
        startByCreating: "Start by creating one",
        viewProjects: "View Projects →"
    },
    projects: {
        title: "Projects",
        projectBoard: "Project board",

        projectHeaderDescription:
        "Create and manage your Agile projects in one place.",
        recentProjects: "Recent projects",

        activeWorkDescription:
            "A quick view of your active work.",

        projectCount: "projects",
        searchProject: "Search project...",

        allProjects: "All Projects",


        completed: "Completed",

        nameAsc: "Name A-Z",

        nameDesc: "Name Z-A",

        newest: "Newest",

        oldest: "Oldest",
        noDescriptionCard: "No description yet. Add context to keep your team aligned.",

        open: "Open",

        complete: "Complete",
        noProjectsYet: "No projects yet",

        createFirstProject:
            "Create your first project to turn ideas into a clear plan.",
        workspaceOverview: "Workspace overview",
        keepMoving: "Keep every project moving forward",
        organizeWork: "Organize your work, review progress, and keep your team aligned from one polished dashboard.",
        projects: "Projects",
        focus: "Focus",
        clear: "Clear",
        status: "Status",
        onTrack: "On track",
        projectDetail: "Project detail",
        noDescription: "No description provided yet. Add context to keep your team aligned.",
        openScrumBoard: "Open Scrum Board",
        goToBacklog: "Go to Backlog",
        goToSprints: "Go to Sprints",
        projectMembers: "Project Members",
        active: "Active",
        created: "Created",
        delivery: "Delivery",
        tasks: "Tasks",
        teamMembers: "Team members",
        sprints: "Sprints",
        activeSprints: "Active sprints",
        overview: "Overview",
        whatAbout: "What this project is about",
        planning: "Planning",
        pageDesigned: "This page is designed to give a clear snapshot of the selected project. You can easily expand it later with tasks, timelines, or team updates.",
        keepSummary: "Keep the summary concise so stakeholders can quickly understand the purpose and progress of the work.",
        quickInfo: "Quick info",
        projectName: "Project name",
        description: "Description",
        noDescriptionYet: "No description yet.",
        createdOn: "Created on",
        newProject: "New project",
        startFresh: "Start a fresh project plan",
        addClearName: "Add a clear name and short description so your team can jump in quickly.",
        updateProject: "Update project",
        refineDetails: "Refine project details",
        keepFresh: "Keep your project information fresh and easy to understand.",
        projectNameRequired: "Project name is required",
        projectCreatedSuccess: "Project created successfully.",
        unableToCreate: "Unable to create project.",
        unableToUpdate: "Unable to update project.",
        createProject: "Create Project",
        saveChanges: "Save Changes",
        completeProject: "Complete Project",

        completeProjectConfirm:
            "Are you sure you want to complete this project?",

        completeWarning:
            "Completing this project will change its status to",

        completing: "Completing...",
        reopenProject: "Reopen Project",
        reopenProjectConfirm:
            "Are you sure you want to reopen this project?",
        reopenWarning:
            "The project will return to active status and editing will be enabled again.",
        reopening: "Reopening...",
        readOnlyNotice:
            "This project is completed and read-only. Only the Owner can reopen it.",
        projectSetup: "Project Setup",

        createNewProject: "Create a new project",

        createProjectDescription:
            "Add the essentials and let your team get started quickly.",

        editProject: "Edit project",

        editProjectDescription:
            "Update the project information to keep everything clear and accurate.",

        enterProjectName: "Enter project name",

        enterDescription: "Enter description",

        creating: "Creating...",

        updating: "Updating...",
        deleteProject: "Delete Project",

        deleteProjectConfirm:
            "Are you sure you want to delete",

        deleting: "Deleting...",
    },
    projectActivity: {
        eyebrow: "Project",
        title: "Activity timeline",
        subtitle: "Keep track of the latest project and team updates.",
        filter: "Filter activity",
        allActivities: "All activity",
        loading: "Loading activity",
        loadError: "Unable to load activity. Please try again.",
        retry: "Try again",
        emptyTitle: "No activity yet",
        emptyDescription: "Project updates will appear here.",
        unknownUser: "Unknown member",
        loadMore: "Load older activity",
        showing: "Showing",
        actions: {
            TASK_CREATED: "Task created",
            TASK_UPDATED: "Task updated",
            TASK_ASSIGNED: "Task assigned",
            TASK_MOVED: "Task moved",
            TASK_DELETED: "Task deleted",
            PROJECT_CREATED: "Project created",
            PROJECT_UPDATED: "Project updated",
            PROJECT_COMPLETED: "Project completed",
            PROJECT_REOPENED: "Project reopened",
            SPRINT_CREATED: "Sprint created",
            SPRINT_UPDATED: "Sprint updated",
            SPRINT_STARTED: "Sprint started",
            SPRINT_COMPLETED: "Sprint completed",
            SPRINT_DELETED: "Sprint deleted",
            MEMBER_ADDED: "Member added",
            MEMBER_ROLE_UPDATED: "Member role updated",
            MEMBER_REMOVED: "Member removed",
        },
    },
    backlog: {
    title: "Product Backlog",

    description:
        "Manage User Stories before assigning them to Sprints.",

    searchStory:
        "Search User Story...",

    allPriority:
        "All Priorities",

    high: "High",

    medium: "Medium",

    low: "Low",

    allSprint:
        "All Sprints",

    loading:
        "Loading Product Backlog...",

    noStoriesMatch:
        "No User Stories match your search or filter.",

    empty:
        "Product Backlog is empty",

    changeFilter:
        "Try changing your search or filter.",

    createStoryHint:
        "Create a User Story to get started.",

    createStory:
        "Create User Story",

    createUserStory:
        "Create User Story",

    editUserStory:
        "Edit User Story",

    storyTitle:
        "User Story Title",

    storyTitlePlaceholder:
        "Enter User Story title...",

    storyDescription:
        "Description",

    storyDescriptionPlaceholder:
        "Describe the User Story in detail...",

    priority:
        "Priority",

    storyPoints:
        "Story Points",

    storyTitleRequired:
        "User Story title is required.",

    storyPointMinimum:
        "Story Point must be at least 1.",

    failedToSaveStory:
        "Failed to save User Story.",

    noDescription:
        "No description",

    assignee:
        "Assignee",

    unassigned:
        "Unassigned",

    addToSprint:
        "Add to Sprint",
    addToSprintDescription:
    "Choose a Sprint for this User Story.",

    userStory:
        "User Story",

    selectSprint:
        "Select Sprint",

    selectSprintPlaceholder:
        "-- Select a Sprint --",

    loadingSprints:
        "Loading Sprints...",

    noSprintsAvailable:
        "No Sprints available.",

    status:
        "Status",

    goal:
        "Goal",

    cancel:
        "Cancel",

    adding:
        "Adding...",
    deleteStory: "Delete User Story",

    deleteStoryWarning:
        "This action cannot be undone.",

    deleteStoryConfirm:
        "Are you sure you want to delete this User Story?",

    delete:
        "Delete",

    deleting:
        "Deleting...",
},
    board: {
        title: "Scrum Board",
        sprintBoard: "Sprint board",
        description: "Track work from backlog, in progress to done in a clear and easy-to-work view.",
        focus: "Focus",
        stayAligned: "Stay aligned",
        flow: "Flow",
        moveFaster: "Move faster",
        delivery: "Delivery",
        shipClear: "Ship with clarity",
        searchTask: "Search task...",
        allPriority: "All Priority",
        allAssignees: "All Assignees"
    },
    sprints: {
        title: "Sprints",
        description: "Manage project sprints and their user stories.",
        createSprint: "+ Create Sprint",
        noSprints: "No sprints available",
        createSprintStart: "Create a sprint to get started.",
        loadingFailed: "Failed to load sprints.",
        completeSprint: "Complete Sprint",
        startSprint: "Start Sprint",
        starting: "Starting...",
        deleteSprint: "Delete Sprint",
        deleting: "Deleting...",
        edit: "Edit",
        sprintInfo: "Sprint information",
        loadingDetail: "Loading sprint detail...",
        notFound: "Sprint not found.",
        tasksInSprint: "Tasks in Sprint",
        noTasks: "No tasks in this sprint.",
        storyPoint: "Story Point",
        goal: "Goal",
        startDate: "Start Date",
        endDate: "End Date",
        noGoal: "No goal specified",
        notSpecified: "Not specified",
        completeSprintConfirm:
            "Are you sure you want to complete",
        taskNotCompleted:
            "task is not completed.",
        tasksNotCompleted:
            "tasks are not completed.",
        incompleteTasksReturnToBacklog:
            "These tasks will be returned to the Backlog.",
        allTasksCompleted:
            "All tasks in this sprint are completed.",
        cancel: "Cancel",
        completing: "Completing...",
        createSprintDescription:
            "Create a new sprint for this project.",
        sprintName: "Sprint Name",
        sprintNamePlaceholder:
            "Sprint 1",
        sprintGoalPlaceholder:
            "Sprint goal...",
        creating: "Creating...",
        failedToCreate:
            "Failed to create sprint.",
        editSprint: "Edit Sprint",
        editSprintDescription:
            "Update sprint information.",
        editSprintDates: "Edit Sprint Dates",
        editSprintDatesDescription:
            "Update the start and end dates of this active sprint.",
        invalidDateRange:
            "Start date cannot be after end date.",
        sprintNameRequired:
            "Sprint name is required.",
        failedToUpdate:
            "Failed to update sprint.",
        saving: "Saving...",
        saveChanges: "Save Changes",
        sprintList: "Sprint List",
        active: "Active",
        completed: "Completed",
        planning: "Planning",
        allTasksCompletedText: "All tasks in this sprint are completed.",
        taskCountSingle: "task is not completed.",
        taskCountMultiple: "tasks are not completed.",
        success: "Success",
        deleteConfirmPrefix: "Are you sure you want to delete",
        deleteConfirmSuffix: "?",
    },
    documents: {
        title: "Documents",
        description: "Manage project documents and their versions.",
        newFolder: "+ New Folder",
        uploadDocument: "+ Upload Document",
        loading: "Loading documents...",
        loadMore: "Load more",
        loadingMore: "Loading...",
        showing: "Showing",
        unfiledDocuments: "Unfiled Documents",
        rootDocumentsCount: "documents",
        rootDocumentCount: "document",
        noDocumentsYet: "No documents yet",
        noDocumentsDescription: "Upload a document or create a folder to get started.",
        preview: "Preview",
        download: "Download",
        newVersion: "New Version",
        versions: "Versions",
        rename: "Rename",
        move: "Move",
        delete: "Delete",
        edit: "Edit",
        save: "Save",
        cancel: "Cancel",
        createFolder: "Create Folder",
        editFolder: "Edit Folder",
        folderName: "Folder name",
        folderNameRequired: "Folder name is required.",
        folderDescription: "Create a folder to organize project documents.",
        updateFolderName: "Update the folder name.",
        folderPlaceholder: "e.g. Requirements",
        rootFolder: "Root / No Folder",
        uploadNewVersion: "Upload New Version",
        documentName: "Document Name",
        documentNamePlaceholder: "e.g. Project Specification",
        file: "File",
        maxFileSize: "Maximum file size: 20 MB",
        changeNote: "Change Note",
        initialVersion: "Initial version",
        uploadVersion: "Upload Version",
        uploading: "Uploading...",
        saving: "Saving...",
        saveChanges: "Save Changes",
        createdBy: "Created by",
        updated: "Updated",
        latestFile: "Latest file",
        uploadedBy: "Uploaded by",
        unknown: "Unknown",
        unknownSize: "Unknown size",
        noChangeNote: "No change note",
        noVersions: "No versions found.",
        moveDocumentTitle: "Move Document",
        moveDocumentDescription: "Move \"{name}\" to another folder.",
        destination: "Destination",
        moving: "Moving...",
        noDocumentsInFolder: "No documents in this folder.",
        documentDeleted: "Delete {itemType}?",
        confirmDeleteItem: "Are you sure you want to delete {name}?",
        folderContainsDocuments: "This folder contains {count} document(s). Deleting may also remove its documents.",
        documentWillDeleteVersions: "This will delete the document and all of its versions.",
        deleteFolder: "Delete Folder",
        deleteDocument: "Delete Document",
    },
    members: {
        title: "Project Members",
        description: "Manage members participating in this project.",
        addMember: "+ Add Member",
        noMembers: "No members found",
        member: "Member",
        email: "Email",
        role: "Role",
        action: "Action",
        userId: "User ID",
        noActions: "No actions",
        confirmRemove: "Are you sure you want to remove this member?",
        removeSuccess: "Member removed successfully.",
        removeFailed: "Failed to remove member."
    },
   profile: {
    title: "Profile",
    description:
        "Manage your personal information and password.",

    personalInfo: "Personal Information",

    avatar: "Avatar",
    selectAvatar:
        "Select an image file. Maximum size: 10MB.",
    uploadAvatar: "Upload Avatar",
    uploading: "Uploading...",

    name: "Name",
    email: "Email",

    save: "Save Changes",
    saving: "Saving...",

    profileUpdateSuccess:
        "Profile updated successfully.",

    failedToLoad:
        "Failed to load profile.",

    failedToUpdate:
        "Failed to update profile.",

    avatarUploadedSuccess:
        "Avatar uploaded successfully.",

    failedToUploadAvatar:
        "Failed to upload avatar.",

    selectImage:
        "Please select an image file.",

    avatarTooLarge:
        "Avatar image must be smaller than 10MB.",

    selectImageFirst:
        "Please select an image first.",

    changePassword: "Change Password",

    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm New Password",

    currentPasswordRequired:
        "Current password is required.",

    newPasswordRequired:
        "New password is required.",

    passwordMinLength:
        "New password must be at least 8 characters.",

    passwordSameAsCurrent:
        "New password must be different from the current password.",

    passwordPolicy:
        "Use at least 8 characters with uppercase, lowercase, numbers, and symbols.",

    passwordStrength:
        "Strength",

    passwordWeak:
        "Weak",

    passwordMedium:
        "Medium",

    passwordStrong:
        "Strong",

    showPassword:
        "Show password",

    hidePassword:
        "Hide password",

    passwordMismatch:
        "Passwords do not match.",

    changing: "Changing...",

    passwordChangeSuccess:
        "Password changed successfully.",

    failedToChange:
        "Failed to change password.",

    loading: "Loading profile..."
},
    notifications: {
    title: "Notifications",
    description: "Stay updated with your projects and tasks.",

    markAllAsRead: "Mark all as read",

    all: "All",
    unread: "Unread",

    loading: "Loading notifications...",
    loadFailed: "Failed to load notifications.",

    tryAgain: "Try again",

    noNotifications: "No notifications",
    noUnreadNotifications: "You have no unread notifications.",
    noNotificationsYet: "You don't have any notifications yet.",

    markAsRead: "Mark as read",
    delete: "Delete",

    notification: "Notification"
},
    automation: {
        eyebrow: "PROJECT AUTOMATION",
        title: "Workflow Automation",
        description: "Automate repetitive steps when task statuses change.",
        createRule: "Create rule",
        totalRules: "Total rules",
        activeRules: "Active rules",
        triggerType: "Trigger event",
        statusChange: "Task status changes",
        rulesHeading: "Automation rules",
        rulesSubheading: "Manage the rules for this project",
        emptyTitle: "No automation rules yet",
        emptyDescription: "Create your first rule to reduce repetitive work for your team.",
        createFirstRule: "Create your first rule",
        executionHistory: "Execution history",
        selectRule: "Select a rule to view history",
        selectRuleHint: "Choose “History” on a rule to see its recent executions.",
        loadingHistory: "Loading history...",
        noExecutions: "This rule has no executions yet.",
        page: "Page",
        of: "of",
        triggerNote: "Rules run when a task moves between status columns. Status conditions are optional.",
        deleteTitle: "Delete rule?",
        deleteConfirmation: "Are you sure you want to delete",
        cancel: "Cancel",
        delete: "Delete",
        notifyAssignee: "Notify the assignee",
        createActivity: "Record a project activity",
        active: "Active",
        paused: "Paused",
        noDescription: "No description",
        pauseRule: "Pause rule",
        enableRule: "Enable rule",
        viewHistory: "History",
        success: "Success",
        failed: "Failed",
        skipped: "Skipped",
        task: "Task",
        noDetails: "No details",
        edit: "Edit",
        newRule: "Create automation rule",
        editRule: "Edit rule",
        formDescription: "Choose the event, conditions, and action for this rule.",
        ruleName: "Rule name",
        ruleNamePlaceholder: "e.g. Notify when completed",
        descriptionLabel: "Description",
        descriptionPlaceholder: "A short description of this rule",
        when: "When",
        fromStatus: "From status",
        toStatus: "To status",
        anyStatus: "Any status",
        then: "Then do",
        notificationMessage: "Notification message",
        activityDescription: "Activity description",
        optionalMessage: "Leave blank to use the default message",
        notificationHint: "The notification is sent to the task's current assignee.",
        close: "Close",
        saving: "Saving...",
        saveChanges: "Save changes",
        nameRequired: "Please enter a rule name.",
        loadFailed: "Could not load workflow automation rules.",
        saveFailed: "Could not save the rule.",
        updateFailed: "Could not update the rule.",
        deleteFailed: "Could not delete the rule.",
        historyFailed: "Could not load execution history.",
        ruleCreated: "Automation rule created.",
        ruleUpdated: "Automation rule updated.",
        ruleEnabled: "Rule enabled.",
        ruleDisabled: "Rule paused.",
        ruleDeleted: "Rule deleted.",
        dismiss: "Dismiss message",
        loading: "Loading workflow automation...",
        previous: "Previous page",
        next: "Next page",
    },
    common: {
        loading: "Loading...",
        error: "Error",
        success: "Success",
        warning: "Warning",
        info: "Info",
        save: "Save",
        cancel: "Cancel",
        delete: "Delete",
        edit: "Edit",
        add: "Add",
        close: "Close",
        back: "Back",
        next: "Next",
        previous: "Previous",
        submit: "Submit",
        confirm: "Confirm",
        noData: "No data available",
        pleaseWait: "Please wait...",
        loginRequired: "You must be logged in to access this page.",
        notFound: "Page not found",
        permissionDenied: "You do not have permission to access this resource.",
        saving: "Saving...",
        saveChanges: "Save Changes",
    }
};