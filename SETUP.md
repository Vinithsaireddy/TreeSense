# How to Run TreeSense Locally

If you have downloaded the project as a ZIP file from GitHub, follow these step-by-step instructions to get the application running on your computer.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your computer.

---

### Step 1: Extract the ZIP file
Extract the downloaded ZIP file to any folder on your computer.

### Step 2: Open your Terminal / Command Prompt
Open your terminal (or Command Prompt / PowerShell on Windows) and navigate into the extracted project folder. You specifically need to go into the `treesense-react` directory where the frontend code lives:

```bash
cd path/to/extracted-folder/treesense-react
```
*(Tip: In Windows, you can open the `treesense-react` folder, click the address bar at the top, type `cmd`, and press Enter to open a terminal directly in that folder!)*

### Step 3: Install Dependencies
Run the following command to download and install all the required packages for the React application to run:

```bash
npm install
```
*(Note: This might take a minute or two depending on your internet connection.)*

### Step 4: Start the Application
Once the installation is completely finished, start the local development server by running:

```bash
npm run dev
```

### Step 5: View in your Browser
The terminal will output a local URL (it will look something like `http://localhost:5173`). 
Hold `Ctrl` and click the link, or copy and paste it into your web browser to open the application!
