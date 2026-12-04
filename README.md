# Liiga Stats

A responsive web application for analyzing and visualizing match statistics from the Finnish ice hockey Liiga season 2025-2026.

The application uses data from 480 games and provides interactive charts, team statistics, and a match table with filtering, sorting, and pagination.

The main focus of this project is **frontend development, data analysis, and visualization**. The backend is intentionally kept simple and provides match data to the frontend through a REST API.

## Features

- League points and total wins for each team.
- Home and away wins and losses.
- Top 10 games by attendance.
- Average home game attendance by team.
- Interactive Chart.js visualizations.
- Match filtering by team and referee.
- Sorting by date and attendance.
- Pagination with 15 games per page.
- Responsive interface for desktop and mobile devices.

## Technologies

The project uses the following technologies:

- **TypeScript** - frontend and backend development.
- **Node.js and Express** - web server and REST API.
- **SQLite and better-sqlite3** - database and data retrieval.
- **HTML and CSS** - user interface.
- **Spectre.css** - responsive styling and UI components.
- **Chart.js** - data visualization.

## Project Structure

The application is divided into backend and frontend components.

```text
src/
├── backend/                   # Express server and REST API
│   └── server.ts
└── frontend/                  # Frontend TypeScript source code
    ├── analyzers/             # Data analysis classes and interface
    │   ├── Analyzer.ts
    │   ├── AttendanceAnalyzer.ts
    │   ├── AverageAttendanceAnalyzer.ts
    │   ├── MatchStatsAnalyzer.ts
    │   ├── PointsAnalyzer.ts
    │   └── WinAnalyzer.ts
    ├── ApiReader.ts           # Fetches data from the API
    ├── app.ts                 # Application initialization and charts
    ├── GameData.ts            # Match data type
    ├── GameReader.ts          # Converts match data
    ├── GamesTable.ts          # Filters, sorting and pagination
    ├── PointsRules.ts         # Displays point calculation rules
    ├── Result.ts              # Match result definitions
    └── utilities.ts           # Shared helper functions

public/                        # HTML and CSS assets
├── css/
│   ├── spectre.min.css
│   └── style.css
└── index.html

screenshots/                   # Desktop and mobile screenshots

liiga25-26.csv                 # Original match data

package.json                   # Dependencies and npm scripts
package-lock.json              # Dependency lockfile
tsconfig.json                  # TypeScript configuration
test.http                      # API request examples
LICENSE                        # MIT license
README.md                      # Project documentation
```

The backend provides match data through the `/api/games` REST API endpoint.

On the frontend, `ApiReader` fetches the data asynchronously, while `GameReader` converts it into the required types for further processing.

The application uses TypeScript classes, interfaces, and generics. For example, the `Analyzer<T>` interface provides a common structure for different analyzers.

The shared `getMatchPoints()` function calculates league points based on match results and is used by multiple analyzers.

## Database Setup

The match data is originally stored in `liiga25-26.csv`.

The SQLite database is not included in the repository because it can be created from the CSV file.

SQLite3 is required to create and populate the database.

### 1. Create the database

Open a terminal in the project directory and run:

```bash
sqlite3 liiga.db
```

### 2. Create the games table

```sql
CREATE TABLE games (
    Date TEXT NOT NULL,
    Kotijoukkue TEXT NOT NULL,
    Vierasjoukkue TEXT NOT NULL,
    MaalitKoti TEXT NOT NULL,
    MaalitVieras TEXT NOT NULL,
    Tulos TEXT NOT NULL,
    Tuomari TEXT NOT NULL,
    Katsojat TEXT NOT NULL
);
```

### 3. Import the CSV data

The CSV file uses semicolons as separators.

Run the following commands in SQLite:

```text
.mode csv
.separator ","
.import --skip 1 liiga25-26.csv games
```

The `--skip 1` option skips the CSV header row.

### 4. Verify the imported data

```sql
SELECT COUNT(*) FROM games;
```

Expected result:

```text
480
```

### 5. Exit SQLite

```text
.quit
```

### Database Design

All database columns are stored as `TEXT` to demonstrate how even simple text data retrieved from a database can be converted, sorted, filtered, and analyzed on the frontend using TypeScript.

In a more typical database design, dates could be stored in ISO 8601 format (`2025-10-04`), while `MaalitKoti`, `MaalitVieras`, and `Katsojat` could use the `INTEGER` type.

This would make sorting and processing data directly in SQLite easier, especially when using SQL queries with `ORDER BY`. However, in this project, the data processing is intentionally performed on the frontend.

## Installation and Running

### Requirements

- Node.js
- npm
- SQLite3 (for database creation)
- Internet connection (for loading Chart.js from CDN)

### 1. Clone the repository

```bash
git clone https://github.com/roitonen/liiga-stats.git
cd liiga-stats
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the database

Follow the instructions in the [Database Setup](#database-setup) section.

### 4. Start the application

```bash
npm start
```

This command starts the TypeScript compiler in watch mode and the Express server simultaneously.

### 5. Open the application

Open the following address in your browser:

`http://localhost:3000`

Click **Lataa tiedot** to load the match data and display the statistics.

The button is temporarily disabled during loading and becomes available again three seconds after the loading process finishes.

The **Lataa uudelleen** button allows the user to reload the data.

To stop the application, press `Ctrl+C` in the terminal.

## Data Analysis

The application includes five analyzers.

### 1. League Points (`PointsAnalyzer`)

Calculates the total league points for each team.

Points are awarded according to the match result:

- Regulation win: 3 points.
- Overtime or shootout win: 2 points.
- Overtime or shootout loss: 1 point.
- Regulation loss: 0 points.

Teams are sorted by total points in descending order.

### 2. Team Wins (`WinAnalyzer`)

Calculates the total number of wins for each team.

Wins in regulation time, overtime, and shootouts are all included.

### 3. Match Statistics (`MatchStatsAnalyzer`)

Calculates four categories:

- **Kotivoitot** - home wins.
- **Vierasvoitot** - away wins.
- **Kotitappiot** - home losses.
- **Vierastappiot** - away losses.

Statistics can be displayed for all teams or an individual team.

### 4. Highest Attendance (`AttendanceAnalyzer`)

Finds the 10 games with the highest attendance and displays the results in a bar chart.

### 5. Average Attendance (`AverageAttendanceAnalyzer`)

Calculates the average attendance for each team's home games.

The results are sorted from highest to lowest.

## User Interface

The user interface is built with HTML, TypeScript, and Spectre.css. It is responsive and works on smaller screens.

The application contains six views:

1. **Sarjapisteet** - league points and scoring rules.
2. **Voitot** - total wins by team.
3. **Ottelutilastot** - home and away wins and losses displayed in a pie chart.
4. **Yleisö TOP** - the 10 games with the highest attendance.
5. **Yleisö/joukkue** - average home game attendance by team.
6. **Ottelut** - match data displayed in a table.

Users can switch between views without reloading the page.

### Match Table

The match table supports:

- Filtering by team and referee.
- Sorting by date or attendance.
- Pagination using **Edellinen** and **Seuraava** buttons.

The table displays 15 games per page, and the number of pages updates automatically when filters are applied.

Displaying large tables on mobile devices can be difficult, so the match table supports horizontal scrolling. This allows users to access all columns even on smaller screens.

## Screenshots

### Desktop

#### 1. League Points

![League Points](screenshots/sarjapisteet.png)

#### 2. Team Wins

![Team Wins](screenshots/voitot.png)

#### 3. Match Statistics

![Match Statistics](screenshots/ottelutilastot.png)

#### 4. Highest Attendance

![Highest Attendance](screenshots/yleiso-top.png)

#### 5. Average Attendance by Team

![Average Attendance](screenshots/yleiso-joukkue.png)

#### 6. Match Table

![Match Table](screenshots/ottelut.png)

### Mobile

#### 1. League Points

![Mobile League Points](screenshots/m-sarjapisteet.png)

#### 2. Match Statistics

![Mobile Match Statistics](screenshots/m-ottelutilastot.png)

#### 3. Match Table

![Mobile Match Table](screenshots/m-ottelut.png)