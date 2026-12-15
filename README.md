# Portfolio Improvement Using Object-Oriented Programming

## 1. 프로젝트 개요 및 개선 목적

기존 개인 포트폴리오는 자기소개, 기술 스택, 프로젝트 및 연락처를 제공하는 정적인 웹사이트였다. 프로젝트가 하나만 등록되어 있었으며 검색 및 필터 기능이 존재하지 않았다.

이번 과제에서는 기존 홈페이지의 디자인을 유지하면서 JavaScript의 객체지향 프로그래밍을 활용하여 다음과 같은 기능을 추가하였다.

- 프로젝트 5개 등록 및 정보 표시
- 프로젝트 이름, 설명, 기술 기반 검색
- 다중 기술 태그 및 진행 상태 필터
- 날짜 및 이름 기준 정렬
- 검색 결과 개수 표시 및 초기화 기능

## 2. 개선 전후 비교

| Before | After |
| :---: | :---: |
| <img src="screenshots/before.jpeg" width="300"> | <img src="screenshots/after.jpeg" width="300"> |

개선된 홈페이지에서는 사용자가 검색어, 기술 태그, 진행 상태 및 정렬 조건을 설정하여 원하는 프로젝트를 확인할 수 있으며, 초기화 기능을 통해 모든 검색 및 필터 조건을 해제하고 전체 프로젝트를 다시 확인할 수 있다.

## 3. 객체지향 설계 및 클래스별 책임

| 클래스 | 관리하는 상태 | 주요 책임 |
|---|---|---|
| Project | 제목, 설명, 기술 태그, 상태, 날짜 | 프로젝트 정보 관리 및 검색 조건 판단 |
| SearchCriteria | 검색어, 태그, 상태, 정렬 방식 | 검색 조건 관리 및 유효성 검사 |
| ProjectRepository | 프로젝트 목록 | 저장, 중복 검사, 검색 및 정렬 |
| ProjectView | 화면 표시 요소 | 프로젝트 및 검색 결과 표시 |
| PortfolioController | 협력 객체 및 입력 요소 | 사용자 입력 처리 및 객체 간 협력 조정 |

사용자가 검색 조건을 변경하면 PortfolioController가 SearchCriteria의 상태를 변경한다. ProjectRepository는 각 Project 객체의 matches() 메서드를 통해 검색 결과를 생성하며, ProjectView는 전달받은 결과를 화면에 표시한다.

## 4. 수업에서 배운 객체지향 개념 적용

### 4.1 Class, Object, State and Behavior (Chapter 01)

Project 클래스를 정의하고 new Project()를 통해 서로 다른 프로젝트 객체를 생성하였다. 각 객체는 제목, 설명, 기술 태그, 진행 상태 및 날짜라는 고유한 상태를 가지며, matches() 등의 메서드를 통해 동작을 수행한다.

### 4.2 Encapsulation (Chapter 02)

수업에서 배운 Java의 접근 제어자인 private 대신 JavaScript의 private field 문법인 #을 사용하여 Project, SearchCriteria 및 ProjectRepository의 내부 상태에 외부에서 직접 접근하지 못하도록 하였다. 정의된 메서드를 통해서만 내부 상태를 조회하거나 변경할 수 있도록 설계하였다.

### 4.3 Object Invariants and Guard (Chapter 02)

객체가 올바른 상태를 유지하도록 다음과 같은 불변 조건을 설정하였다.

- 프로젝트 제목과 설명은 비어 있을 수 없다.
- 최소 하나의 유효한 기술 태그가 존재해야 한다.
- 진행 상태와 날짜는 유효한 값이어야 한다.
- 동일한 제목의 프로젝트는 중복 등록할 수 없다.
- 정렬 방식은 사전에 정의된 값만 허용한다.

조건을 만족하지 않는 요청은 예외를 발생시켜 거부한다.

### 4.4 Failure Atomicity (Chapter 02)

setSortOrder() 메서드는 정렬 방식의 유효성을 검사한 후 상태를 변경한다. 따라서 잘못된 정렬 요청이 발생하더라도 기존 상태가 유지된다. 중복 프로젝트 등록 검사에도 동일한 원리를 적용하였다.

### 4.5 Defensive Copy (Chapter 02)

getTags()와 getAll() 메서드는 내부 배열의 복사본을 반환하여 외부에서 원본 배열의 구조를 변경하지 못하도록 하였다. 검색 및 정렬 과정에서도 별도의 배열을 사용하여 원본 목록의 순서를 보호하였다.

### 4.6 Object Collaboration and Constructor Injection (Chapter 03)

PortfolioController는 생성자를 통해 ProjectRepository, SearchCriteria 및 ProjectView 객체를 전달받는다. 각 객체가 자신의 책임을 수행하고 PortfolioController가 객체 간 협력을 조정하도록 설계하였다.

## 5. 테스트 및 실행 결과

### 5.1 정상 기능 및 경계 상황 테스트

| 테스트 | 입력 및 조건 | 예상 결과 | 실제 결과 | 결과 |
|---|---|---|---|---|
| 검색 | Python | 3개 | 3개 표시 | [사진](screenshots/search.png) |
| 다중 태그 | Python, Flask | FocusAI | FocusAI 표시 | [사진](screenshots/filter.png) |
| 정렬 | 오래된 순 | FocusAI가 첫 번째 | 예상과 일치 | [사진](screenshots/sort.png) |
| 결과 없음 | Python, JavaScript | 0개 | 0개 표시 | [사진](screenshots/emtpy.png) |
### 5.2 객체지향 설계 검증 테스트

| 테스트 | 입력 및 조건 | 예상 결과 | 실제 결과 | 결과 |
|---|---|---|---|---|
| 불변 조건 | 빈 제목 | 객체 생성 거부 | Error 발생 | [사진](screenshots/invariant.png) |
| 실패 원자성 | 잘못된 정렬 방식 | 기존 newest 유지 | newest 유지 | [사진](screenshots/failureAtomicity.png) |
| 방어적 복사 | 복사된 태그에 Java 추가 | 원본 유지 | 원본 유지 | [사진](screenshots/defensiveCopy.png) |
| 중복 등록 | 기존 프로젝트 재등록 | 등록 거부 및 5개 유지 | 5개 유지 | [사진](screenshots/duplicate.png) |
| 원본 데이터 보호 | 최신순 정렬 | 원본 순서 유지 | 기존 순서 유지 | [사진](screenshots/originalData.png) |

모든 테스트에서 예상 결과와 실제 결과가 일치하였다. 잘못된 요청이 거부되더라도 기존 객체의 상태와 원본 데이터가 유지되는 것을 확인하였다.

## 6. 설계 선택 및 한계

모든 기능을 하나의 함수나 클래스에서 처리하는 방식은 초기 구현이 간단하지만 기능이 증가할수록 유지보수가 어려워질 수 있다.

이번 프로젝트에서는 클래스별 책임을 분리하였다. 클래스의 수와 객체를 연결하는 코드가 증가하지만 각 기능을 독립적으로 수정하고 테스트하기 쉽다는 장점이 있다.

모든 프로젝트가 동일한 구조와 동작을 가지므로 불필요한 상속을 사용하지 않고 객체 간 협력을 중심으로 설계하였다.

현재 프로젝트 데이터는 JavaScript 코드 내부에 저장되며 별도의 데이터베이스는 사용하지 않는다. 향후 데이터 저장 및 프로젝트 등록 기능을 추가할 수 있다.

## 7. 결론

기존의 정적인 포트폴리오를 사용자 입력에 따라 동적으로 작동하는 웹사이트로 개선하였다. 이를 통해 수업에서 배운 캡슐화, 불변 조건, 실패 원자성, 방어적 복사, 책임 분리 및 객체 간 협력의 개념을 실제 웹 애플리케이션에 적용하였다.

## 8. 참고 자료

- Chapter 01: Object-Oriented Programming: A Working Model
- Chapter 02: Encapsulation and Object Invariants
- Chapter 03: Object Collaboration and Class Relationships
- Chapter 04: Inheritance and Dynamic Binding
- 기존 포트폴리오: https://cristiano85-dot.github.io/hunhui5150.github.io/
- OpenAI ChatGPT: 객체지향 설계, JavaScript 구현, 테스트 코드 및 보고서 작성 보조에 활용.