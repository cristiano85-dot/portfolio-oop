
// ========================================
// 1. Project: 개별 프로젝트 정보 관리
// ========================================

class Project {
    #title;
    #description;
    #tags;
    #status;
    #date;

    constructor(title, description, tags, status, date) {
        if (typeof title !== "string" || title.trim() === "") {
            throw new Error("프로젝트 제목은 비어 있을 수 없습니다.");
        }

        if (typeof description !== "string" || description.trim() === "") {
            throw new Error("프로젝트 설명을 입력해야 합니다.");
        }

        if (!Array.isArray(tags) || tags.length === 0 ||
            !tags.every(tag => typeof tag === "string" && tag.trim() !== "")) {
            throw new Error("올바른 기술 태그가 필요합니다.");
        }

        if (!["완료", "진행 중"].includes(status)) {
            throw new Error("잘못된 진행 상태입니다.");
        }

        if (typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(Date.parse(date)) ||
            new Date(date).toISOString().slice(0, 10) !== date) {
            throw new Error("잘못된 날짜입니다.");
        }

        this.#title = title.trim();
        this.#description = description.trim();
        this.#tags = [...new Set(tags.map(tag => tag.trim()))];
        this.#status = status;
        this.#date = date;
    }

    getTitle() {
        return this.#title;
    }

    getDescription() {
        return this.#description;
    }

    getTags() {
        return [...this.#tags];
    }

    getStatus() {
        return this.#status;
    }

    getDate() {
        return this.#date;
    }

    matches(criteria) {
        const keyword = criteria.getKeyword();

        const content = (
            this.#title + " " +
            this.#description + " " +
            this.#tags.join(" ")
        ).toLowerCase();

        const keywordMatch = content.includes(keyword);

        const tagMatch = criteria.getTags().every(tag =>
            this.#tags.includes(tag)
        );

        const statusMatch =
            criteria.getStatus() === "All" ||
            this.#status === criteria.getStatus();

        return keywordMatch && tagMatch && statusMatch;
    }
}


// ========================================
// 2. SearchCriteria: 검색 조건 관리
// ========================================

class SearchCriteria {
    #keyword = "";
    #tags = [];
    #status = "All";
    #sortOrder = "newest";

    getKeyword() {
        return this.#keyword;
    }

    getTags() {
        return [...this.#tags];
    }

    getStatus() {
        return this.#status;
    }

    getSortOrder() {
        return this.#sortOrder;
    }

    setKeyword(keyword) {
        if (typeof keyword !== "string") {
            throw new Error("검색어는 문자열이어야 합니다.");
        }

        this.#keyword = keyword.trim().toLowerCase();
    }

    toggleTag(tag) {
        if (typeof tag !== "string" || tag.trim() === "") {
            throw new Error("잘못된 기술 태그입니다.");
        }

        tag = tag.trim();

        if (this.#tags.includes(tag)) {
            this.#tags = this.#tags.filter(t => t !== tag);
        } else {
            this.#tags.push(tag);
        }
    }

    setStatus(status) {
        if (!["All", "완료", "진행 중"].includes(status)) {
            throw new Error("잘못된 진행 상태입니다.");
        }

        this.#status = status;
    }

    setSortOrder(order) {
        const allowedOrders = [
            "default",
            "newest",
            "oldest",
            "az",
            "za"
        ];

        if (!allowedOrders.includes(order)) {
            throw new Error("지원하지 않는 정렬 방식입니다.");
        }

        this.#sortOrder = order;
    }

    reset() {
        this.#keyword = "";
        this.#tags = [];
        this.#status = "All";
        this.#sortOrder = "newest";
    }
}


// ========================================
// 3. ProjectRepository: 원본 목록 관리
// ========================================

class ProjectRepository {
    #projects = [];

    add(project) {
        if (!(project instanceof Project)) {
            throw new Error("Project 객체만 등록할 수 있습니다.");
        }

        const duplicate = this.#projects.some(p =>
            p.getTitle().toLowerCase() ===
            project.getTitle().toLowerCase()
        );

        if (duplicate) {
            throw new Error("이미 등록된 프로젝트입니다.");
        }

        this.#projects.push(project);
    }

    getAll() {
        return [...this.#projects];
    }

    getCount() {
        return this.#projects.length;
    }

    getAllTags() {
        const tags = new Set();

        for (const project of this.#projects) {
            for (const tag of project.getTags()) {
                tags.add(tag);
            }
        }

        return [...tags];
    }

    search(criteria) {
        const results = this.#projects.filter(project =>
            project.matches(criteria)
        );

        const order = criteria.getSortOrder();

        switch (order) {
            case "newest":
                results.sort((a, b) =>
                    b.getDate().localeCompare(a.getDate())
                );
                break;

            case "oldest":
                results.sort((a, b) =>
                    a.getDate().localeCompare(b.getDate())
                );
                break;

            case "az":
                results.sort((a, b) =>
                    a.getTitle().localeCompare(b.getTitle())
                );
                break;

            case "za":
                results.sort((a, b) =>
                    b.getTitle().localeCompare(a.getTitle())
                );
                break;

            case "default":
                break;
        }

        return results;
    }
}


// ========================================
// 4. ProjectView: 화면 표시 담당
// ========================================

class ProjectView {
    constructor() {
        this.container =
            document.getElementById("projectList");

        this.resultCount =
            document.getElementById("resultCount");

        this.tagContainer =
            document.getElementById("tagFilters");
    }

    renderTags(allTags, selectedTags, onSelect) {
        this.tagContainer.innerHTML = "";

        for (const tag of allTags) {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "tag-button";
            button.textContent = tag;

            const selected = selectedTags.includes(tag);

            button.setAttribute("aria-pressed", String(selected));

            if (selected) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                onSelect(tag);
            });

            this.tagContainer.appendChild(button);
        }
    }

    render(projects, totalCount) {
        this.container.innerHTML = "";

        this.resultCount.textContent =
            "전체 " + totalCount + "개 중 " +
            projects.length + "개 프로젝트";

        if (projects.length === 0) {
            const message = document.createElement("div");

            message.className = "empty-message";
            message.textContent =
                "검색 결과가 없습니다. 검색어나 필터 조건을 변경해 보세요.";

            this.container.appendChild(message);
            return;
        }

        for (const project of projects) {
            const card = document.createElement("div");
            card.className = "project-card";

            const header = document.createElement("div");
            header.className = "project-header";

            const title = document.createElement("h3");
            title.textContent = project.getTitle();

            const status = document.createElement("span");
            status.className = "status";

            if (project.getStatus() === "완료") {
                status.classList.add("completed");
            } else {
                status.classList.add("in-progress");
            }

            status.textContent = project.getStatus();

            header.appendChild(title);
            header.appendChild(status);

            const description = document.createElement("p");
            description.className = "project-description";
            description.textContent = project.getDescription();

            const tags = document.createElement("div");

            for (const tag of project.getTags()) {
                const span = document.createElement("span");

                span.className = "tag";
                span.textContent = tag;

                tags.appendChild(span);
            }

            const date = document.createElement("p");
            date.className = "project-date";
            date.textContent = project.getDate();

            card.appendChild(header);
            card.appendChild(description);
            card.appendChild(tags);
            card.appendChild(date);

            this.container.appendChild(card);
        }
    }
}


// ========================================
// 5. PortfolioController: 객체 간 협력
// ========================================

class PortfolioController {
    constructor(repository, criteria, view) {
        this.repository = repository;
        this.criteria = criteria;
        this.view = view;

        this.searchInput =
            document.getElementById("searchInput");

        this.statusFilter =
            document.getElementById("statusFilter");

        this.sortOrder =
            document.getElementById("sortOrder");

        this.resetButton =
            document.getElementById("resetButton");
    }

    update() {
        const results =
            this.repository.search(this.criteria);

        this.view.render(
            results,
            this.repository.getCount()
        );
    }

    updateTags() {
        this.view.renderTags(
            this.repository.getAllTags(),
            this.criteria.getTags(),
            tag => {
                this.criteria.toggleTag(tag);
                this.updateTags();
                this.update();
            }
        );
    }

    reset() {
        this.criteria.reset();

        this.searchInput.value = "";
        this.statusFilter.value = "All";
        this.sortOrder.value = "newest";

        this.updateTags();
        this.update();
    }

    init() {
        this.searchInput.addEventListener("input", () => {
            this.criteria.setKeyword(this.searchInput.value);
            this.update();
        });

        this.statusFilter.addEventListener("change", () => {
            this.criteria.setStatus(this.statusFilter.value);
            this.update();
        });

        this.sortOrder.addEventListener("change", () => {
            this.criteria.setSortOrder(this.sortOrder.value);
            this.update();
        });

        this.resetButton.addEventListener("click", () => {
            this.reset();
        });

        this.reset();
    }
}


// ========================================
// 6. 프로젝트 객체 생성 및 등록
// ========================================

const repository = new ProjectRepository();

repository.add(new Project(
    "FocusAI",
    "Python과 Flask를 활용한 실시간 사용자 집중도 분석 시스템입니다. OpenCV와 MediaPipe를 활용하여 사용자의 집중 상태를 분석합니다.",
    ["Python", "Flask", "OpenCV", "MediaPipe"],
    "진행 중",
    "2026-03-25"
));

repository.add(new Project(
    "Study Planner",
    "학습 일정, 할 일 목록, 실시간 시계 및 시험 D-Day를 관리하는 웹 애플리케이션입니다.",
    ["JavaScript", "HTML", "CSS"],
    "완료",
    "2026-11-11"
));

repository.add(new Project(
    "Sorting Algorithm Analysis",
    "정렬 알고리즘의 비교 횟수와 쓰기 횟수를 측정하고 알고리즘의 특성을 분석하는 프로젝트입니다.",
    ["Python", "Algorithm"],
    "완료",
    "2026-11-10"
));

repository.add(new Project(
    "Longest Run Analysis",
    "입력 데이터 유형에 따른 알고리즘의 실행 시간과 시간 복잡도를 비교하고 분석하는 프로젝트입니다.",
    ["Python", "Data Analysis", "Algorithm"],
    "완료",
    "2026-09-22"
));

repository.add(new Project(
    "Personal Portfolio",
    "객체지향 설계를 적용하여 프로젝트 검색, 다중 태그 필터, 진행 상태 필터 및 정렬 기능을 구현한 개인 웹사이트입니다.",
    ["JavaScript", "HTML", "CSS", "OOP"],
    "진행 중",
    "2026-12-15"
));


// ========================================
// 7. 객체 연결 및 프로그램 실행
// ========================================

const criteria = new SearchCriteria();

const view = new ProjectView();

const controller = new PortfolioController(
    repository,
    criteria,
    view
);

controller.init();
