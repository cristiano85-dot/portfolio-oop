# Portfolio Improvement Using Object-Oriented Programming

## 1. 프로젝트 개요 및 개선 목적

기존 개인 포트폴리오 홈페이지는 자기소개, 기술 스택, 프로젝트 및 연락처를 제공하는 정적인 웹사이트였다. 기존에는 프로젝트가 하나만 등록되어 있었으며, 사용자가 원하는 프로젝트를 검색하거나 분류하는 기능이 없었다.

이번 과제에서는 기존 홈페이지의 디자인을 유지하면서 JavaScript의 객체지향 프로그래밍을 활용하여 프로젝트 관리 및 검색 기능을 추가하였다.

### 주요 개선 기능

- 프로젝트 5개 등록 및 정보 표시
- 프로젝트 이름, 설명, 기술 기반 검색
- 다중 기술 태그 필터
- 프로젝트 진행 상태 필터
- 날짜, 이름 기준 정렬
- 검색 결과 개수 표시 및 검색 결과가 없는 경우 안내
- 검색, 필터 조건 초기화

## 2. 개선 전후 비교

### Before

기존 홈페이지는 프로젝트 정보를 정적으로 표시하며, 검색 및 필터 기능을 제공하지 않았다.

<img src="screenshots/before.jpeg" alt="Before" width="500">

### After

개선된 홈페이지에서는 사용자가 검색어, 기술 태그, 진행 상태 및 정렬 조건을 설정하여 원하는 프로젝트를 확인할 수 있고, 초기화를 통해 검색, 선택된 태그, 정렬 조건을 원상태로 돌릴 수 있다.

<img src="screenshots/after.jpeg" alt="After" width="500">

## 3. 객체지향 설계 및 클래스별 책임

프로그램의 책임을 분리하기 위해 총 5개의 클래스를 설계하였다.

| 클래스 | 상태 및 관리 대상 | 주요 책임 |
|---|---|---|
| Project | 제목, 설명, 기술 태그, 진행 상태, 날짜 | 프로젝트 정보 관리 및 검색 조건 일치 여부 판단 |
| SearchCriteria | 검색어, 선택된 태그, 진행 상태, 정렬 방식 | 검색 조건 관리 및 유효성 검사 |
| ProjectRepository | 프로젝트 목록 | 프로젝트 저장, 중복 검사, 검색 및 정렬 |
| ProjectView | 화면 표시 요소 | 프로젝트 카드, 태그 버튼 및 검색 결과 표시 |
| PortfolioController | 협력 객체 및 입력 요소 | 사용자 입력 처리 및 객체 간 동작 조정 |

사용자가 검색어를 입력하거나 기술 태그를 선택하면 PortfolioController가 SearchCriteria의 상태를 변경한다. 이후 ProjectRepository가 각 Project 객체의 matches() 메서드를 이용하여 검색 조건에 맞는 프로젝트를 찾는다. 마지막으로 PortfolioController가 검색 결과를 ProjectView에 전달하여 화면을 갱신한다.

이러한 구조를 통해 데이터 관리, 검색 조건 관리, 화면 표시 및 사용자 입력 처리의 책임을 분리하였다.

## 4. 수업에서 배운 객체지향 개념 적용

### 4.1 Class, Object, State and Behavior (Chapter 01)

Project 클래스를 정의하고 new Project()를 사용하여 서로 다른 프로젝트 객체를 생성하였다. 각 객체는 제목, 설명, 기술 태그, 진행 상태 및 날짜라는 고유한 상태를 가지며, matches() 등의 메서드를 통해 동작을 수행한다.

### 4.2 Encapsulation (Chapter 02)

수업에서 배운 java의 접근제어자인 private대신 자바스크립트의 #을 사용하여 Project, SearchCriteria 및 ProjectRepository의 내부 상태에 직접 접근하지 못하도록 하였다.

외부에서는 제공된 메서드를 통해 상태를 조회하거나 변경할 수 있도록 설계하였다.

### 4.3 Object Invariants and Guard (Chapter 02)

객체가 올바른 상태를 유지할 수 있도록 다음과 같은 불변 조건을 설정하였다.

- 프로젝트 제목과 설명은 비어 있을 수 없다.
- 프로젝트에는 최소 하나의 유효한 기술 태그가 존재해야 한다.
- 프로젝트 진행 상태는 완료 또는 진행 중이어야 한다.
- 프로젝트 날짜는 유효한 날짜여야 한다.
- 동일한 제목의 프로젝트는 중복 등록할 수 없다.
- 정렬 방식은 사전에 정의된 값만 허용한다.

잘못된 입력은 상태를 변경하기 전에 검사하며, 조건을 만족하지 않으면 예외를 발생시킨다.

### 4.4 Failure Atomicity (Chapter 02)

SearchCriteria의 setSortOrder() 메서드는 정렬 방식의 유효성을 먼저 검사한 후 상태를 변경한다.

따라서 잘못된 정렬 방식이 전달되더라도 기존 정렬 상태는 유지된다. ProjectRepository의 중복 등록 검사에도 같은 원리를 적용하였다.

### 4.5 Defensive Copy (Chapter 02)

getTags()와 getAll() 메서드는 내부 배열을 직접 반환하지 않고 새로운 배열을 반환한다. 이를 통해 외부에서 반환된 배열을 수정하더라도 원본 배열의 구조가 변경되지 않도록 하였다.

검색 및 정렬 과정에서도 별도의 결과 배열을 사용하여 원본 프로젝트 목록의 순서를 유지하였다.

### 4.6 Object Collaboration and Constructor Injection (Chapter 03)

PortfolioController는 생성자를 통해 ProjectRepository, SearchCriteria 및 ProjectView 객체를 전달받는다.

각 객체가 자신의 책임을 수행하고 PortfolioController가 객체 간 협력을 조정하도록 설계하였다. 이를 통해 하나의 클래스에 모든 기능이 집중되는 것을 방지하였다.

## 5. 테스트 및 실행 결과

### 5.1 정상 기능 및 경계 상황 테스트

| 테스트 | 입력 및 조건 | 예상 결과 | 실제 결과 |
|---|---|---|---|
| 기본 화면 | 초기 실행 | 전체 5개 프로젝트 | 5개 표시 |
| 검색 | Python | 관련 프로젝트 3개 | 3개 표시 |
| 다중 태그 필터 | Python, Flask | FocusAI만 표시 | FocusAI 표시 |
| 정렬 | 오래된 순 | FocusAI가 첫 번째 | FocusAI 표시 |
| 검색 결과 없음 | Python, JavaScript | 프로젝트 0개 | 0개 표시 |

**검색 기능**

<img src="screenshots/search.png" alt="Search" width="500">

**다중 태그 필터**

<img src="screenshots/filter.png" alt="Filter" width="500">

**정렬 기능**

<img src="screenshots/sort.png" alt="Sort" width="500">

**검색 결과가 없는 경우**

<img src="screenshots/emtpy.png" alt="Empty" width="500">

### 5.2 객체지향 설계 검증 테스트

| 테스트 | 입력 및 조건 | 예상 결과 | 실제 결과 |
|---|---|---|---|
| 불변 조건 | 빈 프로젝트 제목 | 객체 생성 거부 | Error 발생 |
| 실패 원자성 | 잘못된 정렬 방식 입력 | 기존 newest 유지 | newest 유지 |
| 방어적 복사 | 반환된 태그 배열에 Java 추가 | 원본 태그 유지 | 원본 유지 |
| 중복 등록 | 기존 프로젝트 재등록 | 등록 거부 및 5개 유지 | 5개 유지 |
| 원본 데이터 보호 | 최신순 정렬 실행 | 원본 목록 순서 유지 | 기존 순서 유지 |

**Invariant**

<img src="screenshots/invariant.png" alt="Invariant" width="500">

**Failure Atomicity**

<img src="screenshots/failureAtomicity.png" alt="Failure Atomicity" width="500">

**Defensive Copy**

<img src="screenshots/defensiveCopy.png" alt="Defensive Copy" width="500">

**Duplicate Project**

<img src="screenshots/duplicate.png" alt="Duplicate" width="500">

**Original Data Protection**

<img src="screenshots/originalData.png" alt="Original Data" width="500">

## 6. 설계 선택 및 대안

모든 검색 및 필터 기능을 하나의 함수 또는 클래스에서 처리하는 방식도 고려할 수 있다. 이러한 방식은 초기 구현이 간단하지만 기능이 추가될수록 코드의 수정과 관리가 어려워질 수 있다.

이번 프로젝트에서는 책임에 따라 클래스를 분리하는 방식을 선택하였다. 클래스의 수가 증가하고 객체를 연결하는 코드가 추가된다는 단점이 있지만, 각 기능을 독립적으로 관리하고 테스트하기 쉽다는 장점이 있다.

또한 모든 프로젝트가 동일한 구조와 동작을 가지므로 별도의 상속 계층을 만들지 않았다. 불필요한 상속보다는 객체 간 협력과 책임 분리를 중심으로 설계하였다.

현재 프로젝트 정보는 JavaScript 코드 내부에 저장되며, 별도의 데이터베이스나 프로젝트 등록 화면은 제공하지 않는다. 향후 데이터 저장 기능과 프로젝트 관리 기능을 추가하여 확장할 수 있다.

## 7. 결론

이번 과제를 통해 기존의 정적인 포트폴리오를 사용자 입력에 따라 동적으로 작동하는 웹사이트로 개선하였다.

특히 수업에서 배운 캡슐화, 불변 조건, 실패 원자성, 방어적 복사, 책임 분리 및 객체 간 협력의 개념을 실제 웹 애플리케이션에 적용하였다. 테스트를 통해 잘못된 요청이 거부되고 기존 객체의 상태와 원본 데이터가 보호되는 것을 확인하였다.

## 8. 참고 자료

- Object-Oriented Programming, Chapter 01: Object-Oriented Programming: A Working Model, 한국외국어대학교 강의자료.
- Object-Oriented Programming, Chapter 02: Encapsulation and Object Invariants, 한국외국어대학교 강의자료.
- Object-Oriented Programming, Chapter 03: Object Collaboration and Class Relationships, 한국외국어대학교 강의자료.
- 기존 개인 포트폴리오: https://cristiano85-dot.github.io/hunhui5150.github.io/
- OpenAI ChatGPT: 객체지향 설계, JavaScript 구현 활용