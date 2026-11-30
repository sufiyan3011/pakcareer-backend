var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// config/db.js
var require_db = __commonJS({
  "config/db.js"(exports2, module2) {
    var path = require("path");
    var fs = require("fs");
    var mongoose = require("mongoose");
    var memoryServer = null;
    var ROOT = path.basename(__dirname) === "config" ? path.join(__dirname, "..") : __dirname;
    async function connectDB2() {
      let uri = process.env.MONGO_URI;
      if (!uri) {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        const dbPath = path.join(ROOT, ".data", "db");
        fs.mkdirSync(dbPath, { recursive: true });
        const localBinary = path.join(ROOT, ".mongodb-bin", process.platform === "win32" ? "mongod.exe" : "mongod");
        memoryServer = await MongoMemoryServer.create({
          // first start on Windows can be slow (antivirus scans the new mongod.exe)
          // small cache so it also fits free hosting plans with 512 MB RAM
          instance: { dbPath, storageEngine: "wiredTiger", port: 27027, launchTimeout: 6e4, args: ["--wiredTigerCacheSizeGB", "0.25"] },
          ...fs.existsSync(localBinary) ? { binary: { systemBinary: localBinary } } : {}
        });
        uri = memoryServer.getUri("pakcareer");
        console.log("MONGO_URI not set - using local development MongoDB (backend/.data/db)");
      }
      await mongoose.connect(uri);
      console.log("MongoDB connected");
    }
    async function disconnectDB() {
      await mongoose.disconnect();
      if (memoryServer) await memoryServer.stop({ doCleanup: false });
    }
    module2.exports = { connectDB: connectDB2, disconnectDB };
  }
});

// models/career.js
var require_career = __commonJS({
  "models/career.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var weights = {
      type: Map,
      of: { type: Number, min: 0, max: 1 },
      default: {}
    };
    var careerSchema = new mongoose.Schema(
      {
        slug: { type: String, required: true, unique: true },
        title: { type: String, required: true },
        titleUr: String,
        icon: { type: String, default: "\u{1F4BC}" },
        sector: String,
        // Agriculture, Health, IT, Engineering, Education, Business, Trades, Public Service
        pathwayType: { type: String, enum: ["academic", "vocational", "both"], default: "academic" },
        summary: String,
        duties: [String],
        qualifications: [String],
        pathway: [String],
        // e.g. ["Matric (Science)", "FSc Pre-Engineering", "BE Electrical", "Electrical Engineer"]
        institutions: [String],
        // where to study (types or examples)
        salaryPKR: { min: Number, max: Number },
        // indicative monthly range
        outlook: { type: String, enum: ["high", "growing", "stable", "limited"], default: "stable" },
        regionalDemand: String,
        // Matching data for the recommendation engine
        riasec: { type: String, required: true },
        // ordered Holland code, e.g. "RI"
        aptitudes: weights,
        // verbal, numerical, logical, spatial -> importance 0..1
        skills: weights,
        // technical, agricultural, vocational, soft -> importance 0..1
        personality: weights,
        // O, C, E, A (and low N) -> importance 0..1
        subjects: [String],
        // helpful school subjects
        minEducation: {
          type: String,
          enum: ["Matric", "Intermediate", "DAE Diploma", "Undergraduate"],
          default: "Matric"
        },
        yearsToEnter: Number,
        // approximate years of study/training after current level
        costLevel: { type: String, enum: ["low", "medium", "high"], default: "medium" },
        ruralEconomy: { type: Boolean, default: false },
        canStartLocally: { type: Boolean, default: false },
        active: { type: Boolean, default: true }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("Career", careerSchema);
  }
});

// models/scholarship.js
var require_scholarship = __commonJS({
  "models/scholarship.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var monthWindow = new mongoose.Schema({ startMonth: Number, endMonth: Number }, { _id: false });
    var scholarshipSchema = new mongoose.Schema(
      {
        slug: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        nameUr: String,
        provider: String,
        type: { type: String, enum: ["need", "merit", "need_merit", "area", "loan", "training"], default: "need" },
        url: String,
        summary: String,
        coverage: String,
        // eligibility rules
        levels: [String],
        provinces: [String],
        maxIncomeBand: { type: String, default: null },
        minPercentage: { type: Number, default: null },
        genders: [String],
        areas: [String],
        sectors: [String],
        // application help
        typicalWindow: { type: monthWindow, default: null },
        documents: [String],
        steps: [String],
        verifyNote: String,
        active: { type: Boolean, default: true }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("Scholarship", scholarshipSchema);
  }
});

// models/institution.js
var require_institution = __commonJS({
  "models/institution.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var monthWindow = new mongoose.Schema({ startMonth: Number, endMonth: Number }, { _id: false });
    var institutionSchema = new mongoose.Schema(
      {
        slug: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        city: String,
        district: { type: String, default: null },
        province: { type: String, default: null },
        type: { type: String, enum: ["university", "medical", "agriculture", "engineering", "vocational", "college"], default: "university" },
        sector: { type: String, enum: ["public", "private"], default: "public" },
        network: { type: Boolean, default: false },
        // e.g. TEVTA: institutes in many districts
        programs: [String],
        sectors: [String],
        feePKRPerYear: { min: Number, max: Number },
        admissionWindow: { type: monthWindow, default: null },
        entryTests: [String],
        hostel: Boolean,
        girlsHostel: Boolean,
        womenOnly: { type: Boolean, default: false },
        url: String,
        active: { type: Boolean, default: true }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("Institution", institutionSchema);
  }
});

// models/entryTest.js
var require_entryTest = __commonJS({
  "models/entryTest.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var entryTestSchema = new mongoose.Schema(
      {
        slug: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        fullName: String,
        conductedBy: String,
        url: String,
        forPrograms: [String],
        sectors: [String],
        subjects: [String],
        format: String,
        eligibility: String,
        testWindow: { startMonth: Number, endMonth: Number },
        prepTips: [String],
        practice: [{ _id: false, q: String, options: [String], answer: Number }],
        active: { type: Boolean, default: true }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("EntryTest", entryTestSchema);
  }
});

// data/careers.js
var require_careers = __commonJS({
  "data/careers.js"(exports2, module2) {
    module2.exports = [
      // ---------------- Agriculture & rural economy ----------------
      {
        slug: "agri-tech-specialist",
        title: "Agri-Tech Specialist",
        titleUr: "\u0632\u0631\u0639\u06CC \u0679\u06CC\u06A9\u0646\u0627\u0644\u0648\u062C\u06CC \u0645\u0627\u06C1\u0631",
        icon: "\u{1F69C}",
        sector: "Agriculture",
        pathwayType: "academic",
        summary: "Uses technology such as sensors, drones, mobile apps and data to help farmers grow more with less water and fertiliser.",
        duties: ["Advise farmers on modern farming tools", "Set up drip irrigation and soil sensors", "Analyse crop and weather data", "Train farmers to use agri apps"],
        qualifications: ["BS Agriculture / Agricultural Engineering / Agri-Informatics", "Short courses in GIS or data analysis help"],
        pathway: ["Matric (Science)", "FSc Pre-Engineering or Pre-Medical", "BS Agriculture / Agri Engineering (4 years)", "Agri-Tech Specialist"],
        institutions: ["Sindh Agriculture University Tandojam", "University of Agriculture Faisalabad", "PMAS Arid Agriculture University"],
        salaryPKR: { min: 5e4, max: 2e5 },
        outlook: "growing",
        regionalDemand: "Rising demand in Sindh and Punjab farming districts and with agri start-ups.",
        riasec: "RIC",
        aptitudes: { numerical: 0.6, logical: 0.7, spatial: 0.5, verbal: 0.3 },
        skills: { technical: 0.8, agricultural: 0.9, soft: 0.4 },
        personality: { O: 0.7, C: 0.6 },
        subjects: ["Biology", "Agriculture", "Computer Science", "Mathematics"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium",
        ruralEconomy: true
      },
      {
        slug: "agriculture-officer",
        title: "Agriculture Officer",
        titleUr: "\u0627\u06CC\u06AF\u0631\u06CC\u06A9\u0644\u0686\u0631 \u0622\u0641\u06CC\u0633\u0631",
        icon: "\u{1F33E}",
        sector: "Agriculture",
        pathwayType: "academic",
        summary: "Government or private officer who guides farmers on crops, seeds, pests and new methods.",
        duties: ["Visit farms and give advice", "Run awareness campaigns", "Monitor crop diseases and pests", "Distribute seeds and subsidies"],
        qualifications: ["BS (Hons) Agriculture", "SPSC/PPSC exam for government posts"],
        pathway: ["Matric (Science)", "FSc Pre-Medical", "BS Agriculture (4 years)", "Public Service Commission exam", "Agriculture Officer"],
        institutions: ["Sindh Agriculture University Tandojam", "University of Agriculture Faisalabad"],
        salaryPKR: { min: 6e4, max: 18e4 },
        outlook: "stable",
        regionalDemand: "Posts in every district agriculture extension department.",
        riasec: "RSI",
        aptitudes: { verbal: 0.5, numerical: 0.4, logical: 0.5 },
        skills: { agricultural: 0.9, soft: 0.7, technical: 0.4 },
        personality: { A: 0.6, E: 0.5, C: 0.6 },
        subjects: ["Biology", "Agriculture", "Chemistry"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium",
        ruralEconomy: true
      },
      {
        slug: "veterinary-doctor",
        title: "Veterinary Doctor (DVM)",
        titleUr: "\u0648\u06CC\u0679\u0631\u0646\u0631\u06CC \u0688\u0627\u06A9\u0679\u0631",
        icon: "\u{1F404}",
        sector: "Agriculture",
        pathwayType: "academic",
        summary: "Treats livestock and pets, prevents animal diseases and helps farmers improve milk and meat production.",
        duties: ["Diagnose and treat animals", "Vaccinate livestock", "Advise on animal feed and breeding", "Work in government veterinary hospitals or private practice"],
        qualifications: ["Doctor of Veterinary Medicine (DVM, 5 years)"],
        pathway: ["Matric (Science)", "FSc Pre-Medical", "DVM (5 years)", "Veterinary Doctor"],
        institutions: ["Sindh Agriculture University Tandojam", "UVAS Lahore", "University of Agriculture Faisalabad"],
        salaryPKR: { min: 6e4, max: 25e4 },
        outlook: "growing",
        regionalDemand: "High in livestock areas of Sindh, Punjab and Balochistan; private practice possible in villages.",
        riasec: "IRS",
        aptitudes: { logical: 0.6, verbal: 0.5, numerical: 0.4 },
        skills: { agricultural: 0.7, technical: 0.5, soft: 0.6 },
        personality: { A: 0.6, C: 0.7 },
        subjects: ["Biology", "Chemistry"],
        minEducation: "Intermediate",
        yearsToEnter: 5,
        costLevel: "medium",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "livestock-assistant",
        title: "Veterinary / Livestock Assistant",
        titleUr: "\u0644\u0627\u0626\u06CC\u0648 \u0627\u0633\u0679\u0627\u06A9 \u0627\u0633\u0633\u0679\u0646\u0679",
        icon: "\u{1F410}",
        sector: "Agriculture",
        pathwayType: "vocational",
        summary: "Supports vets with vaccination, artificial insemination and first aid for animals in villages.",
        duties: ["Vaccinate animals", "Artificial insemination", "Basic animal treatment", "Keep livestock health records"],
        qualifications: ["Livestock Assistant diploma (1-2 years)", "Short courses from livestock department"],
        pathway: ["Matric (Science)", "Livestock Assistant Diploma (1-2 years)", "Livestock Assistant"],
        institutions: ["Livestock training institutes", "TEVTA / NAVTTC partner institutes"],
        salaryPKR: { min: 3e4, max: 7e4 },
        outlook: "stable",
        regionalDemand: "Needed in almost every rural union council.",
        riasec: "RS",
        aptitudes: { logical: 0.3, verbal: 0.3 },
        skills: { agricultural: 0.9, vocational: 0.7, soft: 0.5 },
        personality: { A: 0.5, C: 0.6 },
        subjects: ["Biology", "Agriculture"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "food-processing-technologist",
        title: "Food Processing Technologist",
        titleUr: "\u0641\u0648\u0688 \u067E\u0631\u0648\u0633\u06CC\u0633\u0646\u06AF \u0679\u06CC\u06A9\u0646\u0627\u0644\u0648\u062C\u0633\u0679",
        icon: "\u{1F96B}",
        sector: "Agriculture",
        pathwayType: "both",
        summary: "Turns crops, milk and fruit into safe packaged products and checks food quality.",
        duties: ["Run and improve processing lines", "Test food quality and safety", "Reduce post-harvest losses", "Develop new products from local produce"],
        qualifications: ["BS Food Science & Technology", "or DAE / certificate in Food Technology"],
        pathway: ["Matric (Science)", "FSc or DAE Food Technology", "BS Food Science (4 years) - optional", "Food Technologist"],
        institutions: ["Sindh Agriculture University", "University of Agriculture Faisalabad", "TEVTA food technology courses"],
        salaryPKR: { min: 4e4, max: 18e4 },
        outlook: "growing",
        regionalDemand: "Mango, date, rice and dairy processing units in Sindh and Punjab.",
        riasec: "IRC",
        aptitudes: { numerical: 0.5, logical: 0.6, verbal: 0.3 },
        skills: { technical: 0.6, agricultural: 0.7, vocational: 0.5 },
        personality: { C: 0.8, O: 0.5 },
        subjects: ["Chemistry", "Biology"],
        minEducation: "Matric",
        yearsToEnter: 3,
        costLevel: "medium",
        ruralEconomy: true
      },
      {
        slug: "agri-entrepreneur",
        title: "Agri / Rural Entrepreneur",
        titleUr: "\u0632\u0631\u0639\u06CC \u06A9\u0627\u0631\u0648\u0628\u0627\u0631",
        icon: "\u{1F9FA}",
        sector: "Business",
        pathwayType: "vocational",
        summary: "Runs a small farming-linked business: dairy, poultry, nursery, honey, fish farming or selling produce online.",
        duties: ["Plan and run a small business", "Buy inputs and sell produce", "Keep accounts", "Use social media to find buyers"],
        qualifications: ["No fixed degree", "Short courses in business, poultry, dairy or digital marketing"],
        pathway: ["Matric or above", "Short skill course (NAVTTC / DigiSkills / agriculture dept.)", "Start small with family support or microfinance", "Rural Entrepreneur"],
        institutions: ["NAVTTC", "DigiSkills.pk", "Agriculture & livestock departments", "Microfinance banks"],
        salaryPKR: { min: 2e4, max: 3e5 },
        outlook: "growing",
        regionalDemand: "Can be started in any village; income depends on effort and market access.",
        riasec: "ERC",
        aptitudes: { numerical: 0.5, verbal: 0.4 },
        skills: { agricultural: 0.7, soft: 0.7, vocational: 0.5 },
        personality: { E: 0.7, C: 0.6, O: 0.5 },
        subjects: ["Agriculture", "Commerce"],
        minEducation: "Matric",
        yearsToEnter: 0,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      // ---------------- Renewable energy & trades ----------------
      {
        slug: "solar-technician",
        title: "Solar Energy Technician",
        titleUr: "\u0633\u0648\u0644\u0631 \u0679\u06CC\u06A9\u0646\u06CC\u0634\u0646",
        icon: "\u2600\uFE0F",
        sector: "Energy",
        pathwayType: "vocational",
        summary: "Installs and repairs solar panels, inverters and solar tube-wells for homes and farms.",
        duties: ["Install solar panels and wiring", "Repair inverters and batteries", "Set up solar water pumps", "Advise customers on system size"],
        qualifications: ["Solar PV installation certificate (3-6 months)", "DAE Electrical is a plus"],
        pathway: ["Matric", "Solar PV course - TEVTA / NAVTTC (3-6 months)", "Work with installer", "Own solar business"],
        institutions: ["TEVTA Sindh / Punjab", "NAVTTC", "Government technical colleges"],
        salaryPKR: { min: 35e3, max: 15e4 },
        outlook: "high",
        regionalDemand: "Very high demand across rural Pakistan due to load-shedding and solar tube-wells.",
        riasec: "RC",
        aptitudes: { spatial: 0.6, numerical: 0.5, logical: 0.5 },
        skills: { technical: 0.8, vocational: 0.9 },
        personality: { C: 0.6 },
        subjects: ["Physics", "Mathematics"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "renewable-energy-engineer",
        title: "Renewable Energy Engineer",
        titleUr: "\u0642\u0627\u0628\u0644 \u062A\u062C\u062F\u06CC\u062F \u062A\u0648\u0627\u0646\u0627\u0626\u06CC \u0627\u0646\u062C\u06CC\u0646\u0626\u0631",
        icon: "\u{1F50B}",
        sector: "Energy",
        pathwayType: "academic",
        summary: "Designs solar, wind and biogas systems for villages, farms and industry.",
        duties: ["Design energy systems", "Plan solar and wind projects", "Calculate cost and savings", "Supervise installation teams"],
        qualifications: ["BE / BSc Electrical or Energy Engineering"],
        pathway: ["Matric (Science)", "FSc Pre-Engineering", "ECAT / university entry test", "BE Electrical / Energy (4 years)", "Renewable Energy Engineer"],
        institutions: ["MUET Jamshoro", "NED Karachi", "UET Lahore / Peshawar", "NUST"],
        salaryPKR: { min: 8e4, max: 35e4 },
        outlook: "high",
        regionalDemand: "Growing with solar parks in Sindh, wind corridor (Jhimpir/Gharo) and industry.",
        riasec: "IRC",
        aptitudes: { numerical: 0.9, logical: 0.8, spatial: 0.6 },
        skills: { technical: 0.9 },
        personality: { C: 0.7, O: 0.6 },
        subjects: ["Physics", "Mathematics"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium",
        ruralEconomy: true
      },
      {
        slug: "electrician",
        title: "Electrician",
        titleUr: "\u0627\u0644\u06CC\u06A9\u0679\u0631\u06CC\u0634\u0646",
        icon: "\u{1F4A1}",
        sector: "Trades",
        pathwayType: "vocational",
        summary: "Does house and building wiring, motor winding and repair of electrical equipment.",
        duties: ["House and shop wiring", "Repair motors and fans", "Install switchboards and meters", "Follow safety rules"],
        qualifications: ["TEVTA / NAVTTC electrician certificate (6-12 months)", "or DAE Electrical (3 years)"],
        pathway: ["Middle / Matric", "Electrician course (6-12 months)", "Apprenticeship", "Licensed Electrician / contractor"],
        institutions: ["TEVTA", "NAVTTC", "Government Technical Training Centres"],
        salaryPKR: { min: 3e4, max: 12e4 },
        outlook: "high",
        regionalDemand: "Needed everywhere; good demand in Gulf countries too.",
        riasec: "RC",
        aptitudes: { spatial: 0.6, numerical: 0.4, logical: 0.4 },
        skills: { technical: 0.7, vocational: 0.9 },
        personality: { C: 0.6 },
        subjects: ["Physics"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        canStartLocally: true
      },
      {
        slug: "mobile-repair-technician",
        title: "Mobile Phone Repair Technician",
        titleUr: "\u0645\u0648\u0628\u0627\u0626\u0644 \u0631\u06CC\u067E\u06CC\u0626\u0631 \u0679\u06CC\u06A9\u0646\u06CC\u0634\u0646",
        icon: "\u{1F4F1}",
        sector: "Trades",
        pathwayType: "vocational",
        summary: "Repairs smartphones - screens, batteries, charging ports and software problems.",
        duties: ["Diagnose phone faults", "Replace parts", "Install software and recover data", "Run a repair shop"],
        qualifications: ["Mobile repairing course (3-6 months)"],
        pathway: ["Matric", "Mobile repair course - NAVTTC / private (3-6 months)", "Work in a shop", "Own repair shop"],
        institutions: ["NAVTTC", "TEVTA", "Private training centres"],
        salaryPKR: { min: 25e3, max: 1e5 },
        outlook: "growing",
        regionalDemand: "Every town bazaar needs repair shops.",
        riasec: "RE",
        aptitudes: { spatial: 0.5, logical: 0.5 },
        skills: { technical: 0.8, vocational: 0.8, soft: 0.4 },
        personality: { C: 0.5, E: 0.4 },
        subjects: ["Physics", "Computer Science"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        canStartLocally: true
      },
      {
        slug: "auto-mechanic",
        title: "Auto / Tractor Mechanic",
        titleUr: "\u0622\u0679\u0648 / \u0679\u0631\u06CC\u06A9\u0679\u0631 \u0645\u06A9\u06CC\u0646\u06A9",
        icon: "\u{1F527}",
        sector: "Trades",
        pathwayType: "vocational",
        summary: "Repairs motorcycles, cars, tractors and farm machinery.",
        duties: ["Engine repair and servicing", "Fix tractors and threshers", "Diagnose faults", "Run a workshop"],
        qualifications: ["Auto mechanic course (6-12 months)", "or DAE Mechanical / Automobile"],
        pathway: ["Middle / Matric", "Auto mechanic course - TEVTA (6-12 months)", "Apprenticeship", "Own workshop"],
        institutions: ["TEVTA", "NAVTTC", "Government Technical Training Centres"],
        salaryPKR: { min: 3e4, max: 12e4 },
        outlook: "stable",
        regionalDemand: "Strong in farming areas for tractor and machinery repair.",
        riasec: "R",
        aptitudes: { spatial: 0.7, logical: 0.4 },
        skills: { technical: 0.7, vocational: 0.9, agricultural: 0.3 },
        personality: { C: 0.5 },
        subjects: ["Physics"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "tailoring-fashion",
        title: "Tailoring & Fashion Design",
        titleUr: "\u0633\u0644\u0627\u0626\u06CC \u0627\u0648\u0631 \u0641\u06CC\u0634\u0646 \u0688\u06CC\u0632\u0627\u0626\u0646",
        icon: "\u{1F9F5}",
        sector: "Trades",
        pathwayType: "vocational",
        summary: "Designs and stitches clothes, embroidery and Sindhi/rilli handicrafts; can sell online.",
        duties: ["Take measurements and stitch clothes", "Design patterns and embroidery", "Sell through shops or online", "Train helpers"],
        qualifications: ["Dress making / fashion course (3-12 months)", "BS Fashion Design for advanced careers"],
        pathway: ["Any level", "Dress making course - TEVTA / NAVTTC", "Work from home or boutique", "Sell online"],
        institutions: ["TEVTA women vocational centres", "NAVTTC", "PIFD Lahore (degree)"],
        salaryPKR: { min: 2e4, max: 15e4 },
        outlook: "stable",
        regionalDemand: "Home-based work possible anywhere; handicrafts sell well online.",
        riasec: "AR",
        aptitudes: { spatial: 0.7, numerical: 0.3 },
        skills: { vocational: 0.9, technical: 0.4, soft: 0.4 },
        personality: { O: 0.7, C: 0.5 },
        subjects: ["Arts"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      // ---------------- Digital work ----------------
      {
        slug: "freelancer",
        title: "Freelancer (Digital Services)",
        titleUr: "\u0641\u0631\u06CC \u0644\u0627\u0646\u0633\u0631",
        icon: "\u{1F310}",
        sector: "IT",
        pathwayType: "vocational",
        summary: "Works online for clients worldwide - writing, graphic design, data entry, video editing or web work.",
        duties: ["Find clients on Fiverr / Upwork", "Deliver projects on time", "Communicate in English", "Build an online portfolio"],
        qualifications: ["No fixed degree", "DigiSkills.pk free courses", "Strong portfolio"],
        pathway: ["Matric / Intermediate", "Free DigiSkills.pk course (3 months)", "Practice projects + portfolio", "First clients online"],
        institutions: ["DigiSkills.pk", "NAVTTC", "e-Rozgaar centres", "YouTube / Coursera"],
        salaryPKR: { min: 2e4, max: 3e5 },
        outlook: "high",
        regionalDemand: "Possible from any village with mobile internet and a laptop/smartphone.",
        riasec: "AEC",
        aptitudes: { verbal: 0.7, logical: 0.5 },
        skills: { technical: 0.7, soft: 0.6 },
        personality: { C: 0.7, O: 0.6 },
        subjects: ["English", "Computer Science"],
        minEducation: "Matric",
        yearsToEnter: 0.5,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "ecommerce-seller",
        title: "E-commerce Seller",
        titleUr: "\u0627\u06CC \u06A9\u0627\u0645\u0631\u0633 \u0633\u06CC\u0644\u0631",
        icon: "\u{1F6D2}",
        sector: "Business",
        pathwayType: "vocational",
        summary: "Sells local products (handicrafts, dates, honey, clothes) on Daraz, Facebook, Instagram or WhatsApp.",
        duties: ["Photograph and list products", "Handle orders and delivery", "Talk to customers", "Run social media ads"],
        qualifications: ["No fixed degree", "E-commerce / digital marketing course"],
        pathway: ["Matric or above", "DigiSkills e-commerce / digital marketing course", "Start a Daraz or Facebook shop", "Grow your brand"],
        institutions: ["DigiSkills.pk", "Daraz University (free)", "NAVTTC"],
        salaryPKR: { min: 15e3, max: 25e4 },
        outlook: "high",
        regionalDemand: "Lets rural producers reach city buyers directly.",
        riasec: "ECA",
        aptitudes: { verbal: 0.5, numerical: 0.5 },
        skills: { soft: 0.7, technical: 0.5, vocational: 0.3 },
        personality: { E: 0.7, C: 0.6 },
        subjects: ["Commerce", "English"],
        minEducation: "Matric",
        yearsToEnter: 0.5,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "software-developer",
        title: "Software / Web Developer",
        titleUr: "\u0633\u0627\u0641\u0679 \u0648\u06CC\u0626\u0631 \u0688\u0648\u06CC\u0644\u067E\u0631",
        icon: "\u{1F4BB}",
        sector: "IT",
        pathwayType: "both",
        summary: "Builds websites, mobile apps and software. Can work in a software house or remotely.",
        duties: ["Write and test code", "Build websites and apps", "Fix bugs", "Work in a team using Git"],
        qualifications: ["BS Computer Science / Software Engineering / IT", "or strong skills + portfolio"],
        pathway: ["Matric (Science/Computer)", "FSc Pre-Engineering or ICS", "BS CS / SE / IT (4 years) or self-learning", "Junior Developer"],
        institutions: ["MUET", "NED", "FAST NUCES", "COMSATS", "University of Sindh", "freeCodeCamp (free)"],
        salaryPKR: { min: 5e4, max: 4e5 },
        outlook: "high",
        regionalDemand: "Mostly in cities, but remote work is common.",
        riasec: "ICR",
        aptitudes: { logical: 0.9, numerical: 0.7, verbal: 0.4 },
        skills: { technical: 0.9 },
        personality: { O: 0.6, C: 0.7 },
        subjects: ["Computer Science", "Mathematics"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium",
        canStartLocally: true
      },
      {
        slug: "it-support-technician",
        title: "IT Support / Computer Operator",
        titleUr: "\u0622\u0626\u06CC \u0679\u06CC \u0633\u067E\u0648\u0631\u0679 / \u06A9\u0645\u067E\u06CC\u0648\u0679\u0631 \u0622\u067E\u0631\u06CC\u0679\u0631",
        icon: "\u{1F5A5}\uFE0F",
        sector: "IT",
        pathwayType: "vocational",
        summary: "Sets up computers, networks and printers in offices, schools and hospitals; handles data entry.",
        duties: ["Install and fix computers", "Set up internet and networks", "Data entry and MS Office work", "Help staff with IT problems"],
        qualifications: ["DIT / CIT diploma (1 year)", "or DAE Computer Information Technology"],
        pathway: ["Matric", "DIT / CIT (1 year) - board of technical education", "Computer Operator / IT Support"],
        institutions: ["Government polytechnic institutes", "TEVTA", "NAVTTC"],
        salaryPKR: { min: 3e4, max: 9e4 },
        outlook: "stable",
        regionalDemand: "Jobs in district offices, banks, schools and hospitals.",
        riasec: "CR",
        aptitudes: { logical: 0.6, verbal: 0.4 },
        skills: { technical: 0.8, vocational: 0.5 },
        personality: { C: 0.8 },
        subjects: ["Computer Science"],
        minEducation: "Matric",
        yearsToEnter: 1,
        costLevel: "low"
      },
      {
        slug: "graphic-designer",
        title: "Graphic Designer",
        titleUr: "\u06AF\u0631\u0627\u0641\u06A9 \u0688\u06CC\u0632\u0627\u0626\u0646\u0631",
        icon: "\u{1F3A8}",
        sector: "IT",
        pathwayType: "both",
        summary: "Creates logos, posters, social media posts and branding, often as a freelancer.",
        duties: ["Design logos and posters", "Create social media content", "Work with clients on ideas", "Use Photoshop, Illustrator or Canva"],
        qualifications: ["Graphic design course (3-6 months)", "BS Design / Fine Arts for advanced roles"],
        pathway: ["Matric / Intermediate", "DigiSkills graphic design course", "Build portfolio", "Freelance or agency job"],
        institutions: ["DigiSkills.pk", "NAVTTC", "Fine arts departments"],
        salaryPKR: { min: 3e4, max: 2e5 },
        outlook: "growing",
        regionalDemand: "Mostly online / remote work.",
        riasec: "AE",
        aptitudes: { spatial: 0.8, verbal: 0.4 },
        skills: { technical: 0.6, soft: 0.4 },
        personality: { O: 0.9 },
        subjects: ["Arts", "Computer Science"],
        minEducation: "Matric",
        yearsToEnter: 0.5,
        costLevel: "low",
        canStartLocally: true
      },
      // ---------------- Health ----------------
      {
        slug: "doctor-mbbs",
        title: "Doctor (MBBS)",
        titleUr: "\u0688\u0627\u06A9\u0679\u0631",
        icon: "\u{1FA7A}",
        sector: "Health",
        pathwayType: "academic",
        summary: "Diagnoses and treats patients in hospitals and clinics; rural areas have a serious shortage of doctors.",
        duties: ["Examine and treat patients", "Prescribe medicines", "Work in hospitals or rural health centres", "Keep learning through house job and specialisation"],
        qualifications: ["MBBS (5 years) + 1 year house job", "Pass MDCAT for admission"],
        pathway: ["Matric (Science)", "FSc Pre-Medical (high marks)", "MDCAT", "MBBS (5 years)", "House Job", "Doctor"],
        institutions: ["LUMHS Jamshoro", "Dow University Karachi", "PUMHS Nawabshah", "KEMU Lahore"],
        salaryPKR: { min: 8e4, max: 5e5 },
        outlook: "high",
        regionalDemand: "Big shortage in rural health units across all provinces.",
        riasec: "ISA",
        aptitudes: { verbal: 0.7, logical: 0.8, numerical: 0.6 },
        skills: { soft: 0.7, technical: 0.5 },
        personality: { C: 0.9, A: 0.7 },
        subjects: ["Biology", "Chemistry", "Physics"],
        minEducation: "Intermediate",
        yearsToEnter: 6,
        costLevel: "high"
      },
      {
        slug: "nurse",
        title: "Nurse (BSN)",
        titleUr: "\u0646\u0631\u0633",
        icon: "\u{1F489}",
        sector: "Health",
        pathwayType: "academic",
        summary: "Cares for patients, gives medicines and supports doctors; strong demand in Pakistan and abroad.",
        duties: ["Patient care", "Give medicines and injections", "Monitor patients", "Health education"],
        qualifications: ["BS Nursing (4 years)", "Registered with Pakistan Nursing & Midwifery Council"],
        pathway: ["Matric (Science)", "FSc Pre-Medical", "BS Nursing (4 years)", "Registered Nurse"],
        institutions: ["Public nursing colleges", "LUMHS", "Dow University", "Aga Khan University"],
        salaryPKR: { min: 5e4, max: 2e5 },
        outlook: "high",
        regionalDemand: "Shortage in district hospitals; good jobs abroad.",
        riasec: "SI",
        aptitudes: { verbal: 0.5, logical: 0.5, numerical: 0.4 },
        skills: { soft: 0.9, technical: 0.4 },
        personality: { A: 0.9, C: 0.8 },
        subjects: ["Biology", "Chemistry"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium"
      },
      {
        slug: "lady-health-worker",
        title: "Community Health Worker / Midwife",
        titleUr: "\u0644\u06CC\u0688\u06CC \u06C1\u06CC\u0644\u062A\u06BE \u0648\u0631\u06A9\u0631 / \u0645\u0688\u0648\u0627\u0626\u0641",
        icon: "\u{1F931}",
        sector: "Health",
        pathwayType: "vocational",
        summary: "Provides basic health care, vaccination awareness and safe delivery support in the community.",
        duties: ["Home visits", "Mother and child health advice", "Vaccination awareness", "Refer serious cases to hospitals"],
        qualifications: ["Community Midwife / LHW training (1-2 years)"],
        pathway: ["Matric", "Community Midwife or LHW training (1-2 years)", "Community Health Worker"],
        institutions: ["Provincial health department programmes", "Nursing & midwifery schools"],
        salaryPKR: { min: 25e3, max: 6e4 },
        outlook: "stable",
        regionalDemand: "Every rural union council needs trained health workers.",
        riasec: "SC",
        aptitudes: { verbal: 0.5 },
        skills: { soft: 0.9, vocational: 0.5 },
        personality: { A: 0.9, C: 0.6 },
        subjects: ["Biology"],
        minEducation: "Matric",
        yearsToEnter: 1.5,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "pharmacist",
        title: "Pharmacist (Pharm-D)",
        titleUr: "\u0641\u0627\u0631\u0645\u0627\u0633\u0633\u0679",
        icon: "\u{1F48A}",
        sector: "Health",
        pathwayType: "academic",
        summary: "Prepares and dispenses medicines, advises patients, works in hospitals, pharma companies or own pharmacy.",
        duties: ["Dispense medicines", "Check prescriptions", "Quality control in pharma companies", "Advise patients"],
        qualifications: ["Pharm-D (5 years)"],
        pathway: ["Matric (Science)", "FSc Pre-Medical", "Pharm-D (5 years)", "Pharmacist"],
        institutions: ["University of Sindh", "University of Karachi", "Punjab University"],
        salaryPKR: { min: 6e4, max: 25e4 },
        outlook: "growing",
        regionalDemand: "Every district needs licensed pharmacists; can open own pharmacy.",
        riasec: "ICS",
        aptitudes: { logical: 0.7, numerical: 0.6, verbal: 0.5 },
        skills: { technical: 0.5, soft: 0.5 },
        personality: { C: 0.9 },
        subjects: ["Chemistry", "Biology"],
        minEducation: "Intermediate",
        yearsToEnter: 5,
        costLevel: "medium",
        canStartLocally: true
      },
      {
        slug: "medical-lab-technologist",
        title: "Medical Lab Technologist",
        titleUr: "\u0645\u06CC\u0688\u06CC\u06A9\u0644 \u0644\u06CC\u0628 \u0679\u06CC\u06A9\u0646\u0627\u0644\u0648\u062C\u0633\u0679",
        icon: "\u{1F9EA}",
        sector: "Health",
        pathwayType: "both",
        summary: "Runs blood and other medical tests that help doctors diagnose disease.",
        duties: ["Collect samples", "Run lab tests", "Operate lab equipment", "Report results accurately"],
        qualifications: ["BS Medical Lab Technology (4 years)", "or lab technician diploma (2 years)"],
        pathway: ["Matric (Science)", "Lab Technician diploma or FSc Pre-Medical", "BS MLT (optional)", "Lab Technologist"],
        institutions: ["LUMHS", "Dow University", "Paramedical institutes"],
        salaryPKR: { min: 35e3, max: 12e4 },
        outlook: "growing",
        regionalDemand: "Labs in every town; can open a collection centre.",
        riasec: "IRC",
        aptitudes: { logical: 0.6, numerical: 0.5 },
        skills: { technical: 0.7, vocational: 0.5 },
        personality: { C: 0.9 },
        subjects: ["Biology", "Chemistry"],
        minEducation: "Matric",
        yearsToEnter: 2,
        costLevel: "low",
        canStartLocally: true
      },
      // ---------------- Engineering ----------------
      {
        slug: "civil-engineer",
        title: "Civil Engineer",
        titleUr: "\u0633\u0648\u0644 \u0627\u0646\u062C\u06CC\u0646\u0626\u0631",
        icon: "\u{1F3D7}\uFE0F",
        sector: "Engineering",
        pathwayType: "academic",
        summary: "Designs and builds roads, bridges, canals and buildings.",
        duties: ["Design structures", "Supervise construction", "Estimate cost and materials", "Check quality and safety"],
        qualifications: ["BE / BSc Civil Engineering", "Registered with Pakistan Engineering Council"],
        pathway: ["Matric (Science)", "FSc Pre-Engineering", "ECAT / entry test", "BE Civil (4 years)", "Civil Engineer"],
        institutions: ["MUET Jamshoro", "NED Karachi", "UET Lahore", "QUEST Nawabshah"],
        salaryPKR: { min: 7e4, max: 3e5 },
        outlook: "stable",
        regionalDemand: "Irrigation, roads and housing projects in every province.",
        riasec: "RIC",
        aptitudes: { numerical: 0.9, spatial: 0.8, logical: 0.7 },
        skills: { technical: 0.8 },
        personality: { C: 0.8 },
        subjects: ["Mathematics", "Physics"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "medium"
      },
      {
        slug: "associate-engineer",
        title: "Associate Engineer (DAE)",
        titleUr: "\u0627\u06CC\u0633\u0648\u0633\u06CC \u0627\u06CC\u0679 \u0627\u0646\u062C\u06CC\u0646\u0626\u0631",
        icon: "\u2699\uFE0F",
        sector: "Engineering",
        pathwayType: "vocational",
        summary: "Technical diploma holder working as supervisor or technician in civil, electrical or mechanical fields.",
        duties: ["Site supervision", "Technical drawings", "Maintain machines and equipment", "Lead technicians"],
        qualifications: ["Diploma of Associate Engineering (3 years)"],
        pathway: ["Matric (Science)", "DAE - Civil / Electrical / Mechanical (3 years)", "Associate Engineer", "B.Tech later (optional)"],
        institutions: ["Government polytechnic institutes", "TEVTA colleges"],
        salaryPKR: { min: 4e4, max: 15e4 },
        outlook: "stable",
        regionalDemand: "Jobs in WAPDA, irrigation, factories and construction; also abroad.",
        riasec: "RC",
        aptitudes: { spatial: 0.7, numerical: 0.7, logical: 0.6 },
        skills: { technical: 0.8, vocational: 0.7 },
        personality: { C: 0.7 },
        subjects: ["Mathematics", "Physics"],
        minEducation: "Matric",
        yearsToEnter: 3,
        costLevel: "low"
      },
      // ---------------- Education, business, public service ----------------
      {
        slug: "school-teacher",
        title: "School Teacher",
        titleUr: "\u0627\u0633\u06A9\u0648\u0644 \u0679\u06CC\u0686\u0631",
        icon: "\u{1F3EB}",
        sector: "Education",
        pathwayType: "academic",
        summary: "Teaches children in government or private schools; rural schools need qualified teachers, especially women.",
        duties: ["Plan and teach lessons", "Check homework and exams", "Guide students", "Meet parents"],
        qualifications: ["Bachelor's degree + B.Ed / ADE", "Pass teacher recruitment test (e.g. IBA / NTS / STS)"],
        pathway: ["Matric", "Intermediate", "ADE / B.Ed or BS (4 years)", "Teacher recruitment test", "School Teacher"],
        institutions: ["Government elementary colleges of education", "University education departments"],
        salaryPKR: { min: 35e3, max: 12e4 },
        outlook: "stable",
        regionalDemand: "Strong need in rural and girls' schools across all provinces.",
        riasec: "SAE",
        aptitudes: { verbal: 0.8, logical: 0.4 },
        skills: { soft: 0.9 },
        personality: { A: 0.7, E: 0.6, C: 0.6 },
        subjects: ["English", "Urdu", "Mathematics"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "accountant",
        title: "Accountant / Banking Officer",
        titleUr: "\u0627\u06A9\u0627\u0624\u0646\u0679\u0646\u0679 / \u0628\u06CC\u0646\u06A9\u0646\u06AF \u0622\u0641\u06CC\u0633\u0631",
        icon: "\u{1F3E6}",
        sector: "Business",
        pathwayType: "academic",
        summary: "Keeps financial records, prepares accounts and works in banks, companies or government offices.",
        duties: ["Record transactions", "Prepare accounts and tax", "Handle banking customers", "Use Excel and accounting software"],
        qualifications: ["B.Com / BS Accounting & Finance", "CA / ACCA for advanced roles"],
        pathway: ["Matric", "I.Com / FA", "B.Com or BS Accounting (2-4 years)", "Accountant / Banker"],
        institutions: ["IBA", "University of Sindh", "Government commerce colleges"],
        salaryPKR: { min: 45e3, max: 25e4 },
        outlook: "stable",
        regionalDemand: "Banks and businesses in every district town.",
        riasec: "CE",
        aptitudes: { numerical: 0.9, logical: 0.6, verbal: 0.4 },
        skills: { technical: 0.4, soft: 0.5 },
        personality: { C: 0.9 },
        subjects: ["Commerce", "Mathematics"],
        minEducation: "Intermediate",
        yearsToEnter: 3,
        costLevel: "low"
      },
      {
        slug: "civil-servant",
        title: "Civil Servant (CSS / PMS)",
        titleUr: "\u0633\u0648\u0644 \u0633\u0631\u0648\u0646\u0679",
        icon: "\u{1F3DB}\uFE0F",
        sector: "Public Service",
        pathwayType: "academic",
        summary: "Serves in district administration, police, foreign service or tax departments after competitive exams.",
        duties: ["Manage government departments", "Implement policies", "Solve public problems", "Lead teams"],
        qualifications: ["Bachelor's degree (16 years)", "Pass CSS (FPSC) or PMS (provincial PSC)"],
        pathway: ["Matric", "Intermediate", "BS / Bachelor's (4 years)", "CSS or PMS exam", "Civil Servant"],
        institutions: ["Any recognised university", "Preparation through FPSC/SPSC past papers"],
        salaryPKR: { min: 9e4, max: 35e4 },
        outlook: "stable",
        regionalDemand: "Provincial and federal quotas include rural domicile seats.",
        riasec: "ESC",
        aptitudes: { verbal: 0.9, logical: 0.7, numerical: 0.4 },
        skills: { soft: 0.9 },
        personality: { C: 0.8, E: 0.7 },
        subjects: ["English", "Pakistan Studies"],
        minEducation: "Intermediate",
        yearsToEnter: 5,
        costLevel: "low"
      },
      {
        slug: "social-worker",
        title: "Social / Development Worker",
        titleUr: "\u0633\u0645\u0627\u062C\u06CC \u06A9\u0627\u0631\u06A9\u0646",
        icon: "\u{1F91D}",
        sector: "Public Service",
        pathwayType: "academic",
        summary: "Works with NGOs and government on education, health, women's rights and poverty programmes.",
        duties: ["Run community programmes", "Conduct surveys", "Help families access services", "Write reports"],
        qualifications: ["BS Social Work / Sociology / Development Studies"],
        pathway: ["Matric", "Intermediate (any group)", "BS Social Work (4 years)", "NGO / government programmes"],
        institutions: ["University of Sindh", "University of Karachi", "Punjab University"],
        salaryPKR: { min: 4e4, max: 18e4 },
        outlook: "stable",
        regionalDemand: "Many NGOs and BISP programmes work in rural districts.",
        riasec: "SE",
        aptitudes: { verbal: 0.8 },
        skills: { soft: 0.9 },
        personality: { A: 0.9, E: 0.6 },
        subjects: ["English", "Arts"],
        minEducation: "Intermediate",
        yearsToEnter: 4,
        costLevel: "low",
        ruralEconomy: true,
        canStartLocally: true
      },
      {
        slug: "journalist-content-creator",
        title: "Journalist / Content Creator",
        titleUr: "\u0635\u062D\u0627\u0641\u06CC / \u06A9\u0627\u0646\u0679\u06CC\u0646\u0679 \u06A9\u0631\u06CC\u0626\u06CC\u0679\u0631",
        icon: "\u{1F399}\uFE0F",
        sector: "Media",
        pathwayType: "both",
        summary: "Reports news or creates videos and posts in Urdu, Sindhi or English for TV, newspapers or YouTube.",
        duties: ["Research and report stories", "Write scripts", "Record and edit video", "Build an audience"],
        qualifications: ["BS Mass Communication / Media Studies", "or content creation skills + portfolio"],
        pathway: ["Matric", "Intermediate", "BS Mass Communication (optional)", "Local reporter / YouTube channel"],
        institutions: ["University of Sindh", "University of Karachi", "DigiSkills video editing course"],
        salaryPKR: { min: 25e3, max: 25e4 },
        outlook: "growing",
        regionalDemand: "Local news and regional-language content are in demand.",
        riasec: "AES",
        aptitudes: { verbal: 0.9, spatial: 0.3 },
        skills: { soft: 0.8, technical: 0.5 },
        personality: { O: 0.8, E: 0.7 },
        subjects: ["English", "Urdu", "Arts"],
        minEducation: "Matric",
        yearsToEnter: 2,
        costLevel: "low",
        canStartLocally: true
      }
    ];
  }
});

// data/scholarships.js
var require_scholarships = __commonJS({
  "data/scholarships.js"(exports2, module2) {
    var COMMON_DOCS = [
      "CNIC or B-Form",
      "Domicile and PRC (Permanent Residence Certificate)",
      "Latest mark sheets / transcripts",
      "Admission letter or enrolment proof"
    ];
    var INCOME_DOCS = [
      "Family income certificate / salary slip or affidavit",
      "Recent utility bills (electricity, gas)",
      "Death certificate of father/guardian, if applicable"
    ];
    module2.exports = [
      {
        slug: "hec-need-based",
        name: "HEC Need-Based Scholarship Program",
        nameUr: "\u0627\u06CC\u0686 \u0627\u06CC \u0633\u06CC \u0646\u06CC\u0688 \u0628\u06CC\u0633\u0688 \u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E",
        provider: "Higher Education Commission (HEC)",
        type: "need",
        url: "https://www.hec.gov.pk/english/scholarshipsgrants/Pages/default.aspx",
        summary: "Tuition fee and a living stipend for financially needy students at participating public universities.",
        coverage: "Tuition fee + monthly stipend (varies by programme year)",
        levels: ["Undergraduate"],
        provinces: [],
        maxIncomeBand: "25k_50k",
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 10, endMonth: 12 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: [
          "Get admission in a participating public university",
          "Collect the need-based form from your university's Financial Aid Office",
          "Attach income proof and other documents",
          "Attend the interview with the university committee"
        ]
      },
      {
        slug: "benazir-undergraduate",
        name: "Benazir Undergraduate Scholarship (formerly Ehsaas)",
        nameUr: "\u0628\u06CC\u0646\u0638\u06CC\u0631 \u0627\u0646\u0688\u0631 \u06AF\u0631\u06CC\u062C\u0648\u06CC\u0679 \u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E",
        provider: "Government of Pakistan / HEC",
        type: "need",
        url: "https://www.hec.gov.pk/",
        summary: "Large national need-based scholarship for undergraduate students from low-income families, with a share reserved for girls.",
        coverage: "Full tuition fee + monthly living stipend",
        levels: ["Undergraduate", "DAE Diploma"],
        provinces: [],
        maxIncomeBand: "25k_50k",
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 10, endMonth: 12 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: [
          "Check the current call on the HEC website",
          "Fill the online form on the HEC portal",
          "Submit printed form and documents to your university",
          "Appear for the verification interview"
        ],
        verifyNote: "Name and income limit have changed over the years - confirm the current rules on HEC."
      },
      {
        slug: "pm-fee-reimbursement",
        name: "Prime Minister's Fee Reimbursement Scheme (Less Developed Areas)",
        nameUr: "\u0648\u0632\u06CC\u0631 \u0627\u0639\u0638\u0645 \u0641\u06CC\u0633 \u0631\u06CC \u0627\u06CC\u0645\u0628\u0631\u0633\u0645\u0646\u0679 \u0627\u0633\u06A9\u06CC\u0645",
        provider: "HEC",
        type: "area",
        url: "https://www.hec.gov.pk/",
        summary: "Reimburses tuition fee for students from notified less-developed districts studying at public universities.",
        coverage: "Tuition fee reimbursement",
        levels: ["Undergraduate"],
        provinces: [],
        maxIncomeBand: null,
        minPercentage: null,
        genders: [],
        areas: ["rural"],
        sectors: [],
        typicalWindow: { startMonth: 11, endMonth: 1 },
        documents: [...COMMON_DOCS],
        steps: [
          "Check if your district is in the notified list for the current year",
          "Apply through your university's financial aid office during the call"
        ],
        verifyNote: "Only districts notified by HEC qualify - check the current list."
      },
      {
        slug: "sindh-endowment-fund",
        name: "Sindh Educational Endowment Fund (SEEF)",
        nameUr: "\u0633\u0646\u062F\u06BE \u0627\u06CC\u062C\u0648\u06A9\u06CC\u0634\u0646\u0644 \u0627\u0646\u0688\u0648\u0645\u0646\u0679 \u0641\u0646\u0688",
        provider: "Government of Sindh",
        type: "need_merit",
        url: "https://sindheef.org.pk/",
        summary: "Merit-cum-need scholarships for students with Sindh domicile in recognised institutions.",
        coverage: "Tuition fee and/or stipend",
        levels: ["Undergraduate", "DAE Diploma"],
        provinces: ["Sindh"],
        maxIncomeBand: "50k_100k",
        minPercentage: 60,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 9, endMonth: 11 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Watch for the yearly advertisement", "Apply online / through your institution", "Submit documents for verification"]
      },
      {
        slug: "peef",
        name: "Punjab Educational Endowment Fund (PEEF)",
        nameUr: "\u067E\u0646\u062C\u0627\u0628 \u0627\u06CC\u062C\u0648\u06A9\u06CC\u0634\u0646\u0644 \u0627\u0646\u0688\u0648\u0645\u0646\u0679 \u0641\u0646\u0688",
        provider: "Government of Punjab",
        type: "need_merit",
        url: "https://peef.org.pk/",
        summary: "Scholarships for talented students from low-income families, from Intermediate to Master level. Has special quotas for some other regions.",
        coverage: "Tuition fee + stipend",
        levels: ["Intermediate", "Undergraduate", "DAE Diploma"],
        provinces: ["Punjab"],
        maxIncomeBand: "50k_100k",
        minPercentage: 60,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 9, endMonth: 11 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Apply online on the PEEF portal after results", "Submit documents through your institution head", "Wait for selection list"],
        verifyNote: "PEEF also runs quotas for students from other regions - check the current policy."
      },
      {
        slug: "balochistan-endowment-fund",
        name: "Balochistan Educational Endowment Fund (BEEF)",
        nameUr: "\u0628\u0644\u0648\u0686\u0633\u062A\u0627\u0646 \u0627\u06CC\u062C\u0648\u06A9\u06CC\u0634\u0646\u0644 \u0627\u0646\u0688\u0648\u0645\u0646\u0679 \u0641\u0646\u0688",
        provider: "Government of Balochistan",
        type: "need_merit",
        url: "https://www.hec.gov.pk/",
        summary: "Scholarships for students with Balochistan domicile at Intermediate, undergraduate and higher levels.",
        coverage: "Tuition fee + stipend",
        levels: ["Intermediate", "Undergraduate"],
        provinces: ["Balochistan"],
        maxIncomeBand: "50k_100k",
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 9, endMonth: 12 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Watch for the yearly advertisement", "Submit the form with documents", "Verification"],
        verifyNote: "Check the fund's current website and advertisement."
      },
      {
        slug: "usaid-mnbsp",
        name: "USAID Merit & Needs-Based Scholarship Program",
        nameUr: "\u06CC\u0648 \u0627\u06CC\u0633 \u0627\u06CC\u0688 \u0645\u06CC\u0631\u0679 \u0627\u06CC\u0646\u0688 \u0646\u06CC\u0688 \u0628\u06CC\u0633\u0688 \u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E",
        provider: "HEC with USAID",
        type: "need_merit",
        url: "https://www.hec.gov.pk/",
        summary: "Need-based awards at participating universities, historically in agriculture, business, engineering and social sciences, with a focus on women.",
        coverage: "Tuition, books and living allowance",
        levels: ["Undergraduate"],
        provinces: [],
        maxIncomeBand: "25k_50k",
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: ["Agriculture", "Business", "Engineering", "Public Service"],
        typicalWindow: { startMonth: 10, endMonth: 12 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Check with your university's financial aid office whether the programme is running this year", "Apply through the university"],
        verifyNote: "Check whether this programme is currently active before applying."
      },
      {
        slug: "iba-nthp",
        name: "IBA National Talent Hunt Program (NTHP)",
        nameUr: "\u0622\u0626\u06CC \u0628\u06CC \u0627\u06D2 \u0646\u06CC\u0634\u0646\u0644 \u0679\u06CC\u0644\u0646\u0679 \u06C1\u0646\u0679 \u067E\u0631\u0648\u06AF\u0631\u0627\u0645",
        provider: "IBA Karachi",
        type: "merit",
        url: "https://www.iba.edu.pk/",
        summary: "Free preparation programme for talented students from less-privileged areas to compete for admission (and aid) at IBA.",
        coverage: "Free test preparation, boarding during programme; financial aid on admission",
        levels: ["Intermediate"],
        provinces: [],
        maxIncomeBand: "50k_100k",
        minPercentage: 60,
        genders: [],
        areas: ["rural"],
        sectors: ["Business", "IT"],
        typicalWindow: { startMonth: 3, endMonth: 5 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Apply online when the call opens", "Pass the screening test", "Attend the summer preparation programme", "Sit the IBA admission test"]
      },
      {
        slug: "lums-nop",
        name: "LUMS National Outreach Programme (NOP)",
        nameUr: "\u0644\u0645\u0632 \u0646\u06CC\u0634\u0646\u0644 \u0622\u0624\u0679 \u0631\u06CC\u0686 \u067E\u0631\u0648\u06AF\u0631\u0627\u0645",
        provider: "LUMS",
        type: "need_merit",
        url: "https://lums.edu.pk/",
        summary: "Fully funded undergraduate places for academically strong students from low-income families across Pakistan.",
        coverage: "Full tuition, hostel and living support",
        levels: ["Intermediate"],
        provinces: [],
        maxIncomeBand: "25k_50k",
        minPercentage: 70,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: { startMonth: 11, endMonth: 2 },
        documents: [...COMMON_DOCS, ...INCOME_DOCS],
        steps: ["Apply for LUMS undergraduate admission and tick NOP / financial aid", "Take the admission test (or SAT)", "Interview and home verification"]
      },
      {
        slug: "ihsan-trust-qarz",
        name: "Ihsan Trust Interest-Free Education Loan (Qarz-e-Hasna)",
        nameUr: "\u0627\u062D\u0633\u0627\u0646 \u0679\u0631\u0633\u0679 \u0642\u0631\u0636 \u062D\u0633\u0646\u06C1",
        provider: "Ihsan Trust",
        type: "loan",
        url: "https://www.ihsantrust.org/",
        summary: "Interest-free loans for higher education, repaid in easy instalments after getting a job.",
        coverage: "Tuition fee (interest-free loan)",
        levels: ["Undergraduate", "DAE Diploma"],
        provinces: [],
        maxIncomeBand: "50k_100k",
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: null,
        documents: [...COMMON_DOCS, ...INCOME_DOCS, "Guarantor details"],
        steps: ["Check partner institutions", "Apply online", "Verification and guarantor documents"]
      },
      {
        slug: "navttc-skills-stipend",
        name: "NAVTTC / Hunarmand Pakistan Free Skills Training",
        nameUr: "\u0646\u06CC\u0648\u0679\u06CC\u06A9 \u0645\u0641\u062A \u06C1\u0646\u0631 \u062A\u0631\u0628\u06CC\u062A",
        provider: "NAVTTC (Government of Pakistan)",
        type: "training",
        url: "https://navttc.gov.pk/",
        summary: "Free short technical and vocational courses (3-6 months) such as solar, IT, electrician, tailoring - some batches include a monthly stipend.",
        coverage: "Free training; stipend in some programmes",
        levels: ["Matric", "Intermediate", "DAE Diploma", "Undergraduate"],
        provinces: [],
        maxIncomeBand: null,
        minPercentage: null,
        genders: [],
        areas: [],
        sectors: ["Trades", "Energy", "IT", "Agriculture"],
        typicalWindow: null,
        documents: ["CNIC or B-Form", "Last educational certificate", "Passport-size photos"],
        steps: ["Check open batches on the NAVTTC website", "Apply online for a course near your district", "Join the training and complete the assessment"]
      },
      {
        slug: "university-merit",
        name: "University Merit & Financial Aid Scholarships",
        nameUr: "\u06CC\u0648\u0646\u06CC\u0648\u0631\u0633\u0679\u06CC \u0645\u06CC\u0631\u0679 \u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E",
        provider: "Your university",
        type: "merit",
        url: "https://www.hec.gov.pk/",
        summary: "Most universities give fee waivers to toppers and financial aid to needy students. Ask the Financial Aid Office after admission.",
        coverage: "Partial or full fee waiver",
        levels: ["Undergraduate", "DAE Diploma"],
        provinces: [],
        maxIncomeBand: null,
        minPercentage: 75,
        genders: [],
        areas: [],
        sectors: [],
        typicalWindow: null,
        documents: [...COMMON_DOCS],
        steps: ["Visit your university's Financial Aid Office in the first semester", "Ask about merit and need-based awards", "Keep a good GPA to retain the award"]
      }
    ];
  }
});

// data/institutions.js
var require_institutions = __commonJS({
  "data/institutions.js"(exports2, module2) {
    module2.exports = [
      // ---------------- Sindh ----------------
      {
        slug: "university-of-sindh",
        name: "University of Sindh",
        city: "Jamshoro",
        district: "Jamshoro",
        province: "Sindh",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Information Technology", "BS Education", "BS Social Work", "BS Mass Communication", "BBA", "BS Pharmacy (Pharm-D)", "BS English"],
        sectors: ["IT", "Education", "Public Service", "Media", "Business", "Health"],
        feePKRPerYear: { min: 4e4, max: 12e4 },
        admissionWindow: { startMonth: 9, endMonth: 11 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: true,
        url: "https://usindh.edu.pk/"
      },
      {
        slug: "muet",
        name: "Mehran University of Engineering & Technology (MUET)",
        city: "Jamshoro",
        district: "Jamshoro",
        province: "Sindh",
        type: "engineering",
        sector: "public",
        programs: ["BE Civil", "BE Electrical", "BE Mechanical", "BE Software", "BE Computer Systems", "BE Telecommunication", "BE Chemical"],
        sectors: ["Engineering", "IT", "Energy"],
        feePKRPerYear: { min: 6e4, max: 15e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.muet.edu.pk/"
      },
      {
        slug: "lumhs",
        name: "Liaquat University of Medical & Health Sciences (LUMHS)",
        city: "Jamshoro",
        district: "Jamshoro",
        province: "Sindh",
        type: "medical",
        sector: "public",
        programs: ["MBBS", "BDS", "BS Nursing", "DPT", "BS Medical Lab Technology", "Pharm-D"],
        sectors: ["Health"],
        feePKRPerYear: { min: 5e4, max: 2e5 },
        admissionWindow: { startMonth: 10, endMonth: 12 },
        entryTests: ["mdcat"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.lumhs.edu.pk/"
      },
      {
        slug: "sau-tandojam",
        name: "Sindh Agriculture University",
        city: "Tandojam",
        district: "Hyderabad",
        province: "Sindh",
        type: "agriculture",
        sector: "public",
        programs: ["BS (Hons) Agriculture", "Doctor of Veterinary Medicine (DVM)", "BS Food Science & Technology", "BE Agricultural Engineering", "BS Agri-Business"],
        sectors: ["Agriculture", "Business"],
        feePKRPerYear: { min: 4e4, max: 1e5 },
        admissionWindow: { startMonth: 9, endMonth: 11 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: true,
        url: "https://sau.edu.pk/"
      },
      {
        slug: "quest",
        name: "Quaid-e-Awam University of Engineering, Science & Technology (QUEST)",
        city: "Nawabshah",
        district: "Shaheed Benazirabad",
        province: "Sindh",
        type: "engineering",
        sector: "public",
        programs: ["BE Civil", "BE Electrical", "BE Mechanical", "BE Computer Systems", "BS Computer Science"],
        sectors: ["Engineering", "IT", "Energy"],
        feePKRPerYear: { min: 5e4, max: 13e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.quest.edu.pk/"
      },
      {
        slug: "pumhs",
        name: "Peoples University of Medical & Health Sciences for Women (PUMHS)",
        city: "Nawabshah",
        district: "Shaheed Benazirabad",
        province: "Sindh",
        type: "medical",
        sector: "public",
        programs: ["MBBS (women)", "BDS", "BS Nursing", "DPT", "Pharm-D"],
        sectors: ["Health"],
        feePKRPerYear: { min: 5e4, max: 18e4 },
        admissionWindow: { startMonth: 10, endMonth: 12 },
        entryTests: ["mdcat"],
        hostel: true,
        girlsHostel: true,
        womenOnly: true,
        url: "https://pumhs.edu.pk/"
      },
      {
        slug: "salu-khairpur",
        name: "Shah Abdul Latif University",
        city: "Khairpur",
        district: "Khairpur",
        province: "Sindh",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Education", "BS Economics", "BS Chemistry", "BS Sindhi", "BBA"],
        sectors: ["IT", "Education", "Business", "Public Service"],
        feePKRPerYear: { min: 35e3, max: 9e4 },
        admissionWindow: { startMonth: 9, endMonth: 11 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: true,
        url: "https://salu.edu.pk/"
      },
      {
        slug: "sukkur-iba",
        name: "Sukkur IBA University",
        city: "Sukkur",
        district: "Sukkur",
        province: "Sindh",
        type: "university",
        sector: "public",
        programs: ["BBA", "BS Computer Science", "BS Accounting & Finance", "BS Education", "BE Electrical"],
        sectors: ["Business", "IT", "Education", "Engineering"],
        feePKRPerYear: { min: 8e4, max: 2e5 },
        admissionWindow: { startMonth: 4, endMonth: 7 },
        entryTests: ["iba-test"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.iba-suk.edu.pk/"
      },
      {
        slug: "iba-karachi",
        name: "Institute of Business Administration (IBA) Karachi",
        city: "Karachi",
        district: "Karachi",
        province: "Sindh",
        type: "university",
        sector: "public",
        programs: ["BBA", "BS Computer Science", "BS Accounting & Finance", "BS Economics & Mathematics", "BS Social Sciences"],
        sectors: ["Business", "IT"],
        feePKRPerYear: { min: 4e5, max: 7e5 },
        admissionWindow: { startMonth: 1, endMonth: 4 },
        entryTests: ["iba-test"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.iba.edu.pk/"
      },
      {
        slug: "ned",
        name: "NED University of Engineering & Technology",
        city: "Karachi",
        district: "Karachi",
        province: "Sindh",
        type: "engineering",
        sector: "public",
        programs: ["BE Civil", "BE Electrical", "BE Mechanical", "BS Computer Science", "BE Software"],
        sectors: ["Engineering", "IT", "Energy"],
        feePKRPerYear: { min: 7e4, max: 16e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: ["sindh-pre-entry"],
        hostel: true,
        girlsHostel: false,
        url: "https://www.neduet.edu.pk/"
      },
      {
        slug: "university-of-karachi",
        name: "University of Karachi",
        city: "Karachi",
        district: "Karachi",
        province: "Sindh",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Pharmacy (Pharm-D)", "BS Mass Communication", "BS Social Work", "BS Microbiology", "BBA"],
        sectors: ["IT", "Health", "Media", "Public Service", "Business"],
        feePKRPerYear: { min: 3e4, max: 9e4 },
        admissionWindow: { startMonth: 11, endMonth: 1 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uok.edu.pk/"
      },
      {
        slug: "dow",
        name: "Dow University of Health Sciences",
        city: "Karachi",
        district: "Karachi",
        province: "Sindh",
        type: "medical",
        sector: "public",
        programs: ["MBBS", "BDS", "BS Nursing", "DPT", "BS Medical Technology"],
        sectors: ["Health"],
        feePKRPerYear: { min: 6e4, max: 25e4 },
        admissionWindow: { startMonth: 10, endMonth: 12 },
        entryTests: ["mdcat"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.duhs.edu.pk/"
      },
      // ---------------- Punjab ----------------
      {
        slug: "uaf",
        name: "University of Agriculture Faisalabad",
        city: "Faisalabad",
        district: "Faisalabad",
        province: "Punjab",
        type: "agriculture",
        sector: "public",
        programs: ["BSc (Hons) Agriculture", "DVM", "BS Food Science & Technology", "BSc Agricultural Engineering", "BS Agri-Informatics"],
        sectors: ["Agriculture", "IT"],
        feePKRPerYear: { min: 5e4, max: 12e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: ["nts-nat"],
        hostel: true,
        girlsHostel: true,
        url: "https://uaf.edu.pk/"
      },
      {
        slug: "uet-lahore",
        name: "University of Engineering & Technology (UET) Lahore",
        city: "Lahore",
        district: "Lahore",
        province: "Punjab",
        type: "engineering",
        sector: "public",
        programs: ["BSc Civil", "BSc Electrical", "BSc Mechanical", "BSc Computer Science", "BSc Chemical"],
        sectors: ["Engineering", "IT", "Energy"],
        feePKRPerYear: { min: 8e4, max: 18e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: ["ecat"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uet.edu.pk/"
      },
      {
        slug: "punjab-university",
        name: "University of the Punjab",
        city: "Lahore",
        district: "Lahore",
        province: "Punjab",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Mass Communication", "BS Education", "BS Social Work", "Pharm-D", "BBA"],
        sectors: ["IT", "Media", "Education", "Public Service", "Health", "Business"],
        feePKRPerYear: { min: 4e4, max: 12e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://pu.edu.pk/"
      },
      {
        slug: "uvas",
        name: "University of Veterinary & Animal Sciences (UVAS)",
        city: "Lahore",
        district: "Lahore",
        province: "Punjab",
        type: "agriculture",
        sector: "public",
        programs: ["DVM", "BS Food Science", "BS Dairy Technology", "BS Poultry Science"],
        sectors: ["Agriculture"],
        feePKRPerYear: { min: 6e4, max: 14e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://uvas.edu.pk/"
      },
      {
        slug: "iub",
        name: "The Islamia University of Bahawalpur",
        city: "Bahawalpur",
        district: "Bahawalpur",
        province: "Punjab",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Agriculture", "BS Education", "BBA", "Pharm-D", "DVM"],
        sectors: ["IT", "Agriculture", "Education", "Business", "Health"],
        feePKRPerYear: { min: 35e3, max: 11e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.iub.edu.pk/"
      },
      {
        slug: "bzu",
        name: "Bahauddin Zakariya University",
        city: "Multan",
        district: "Multan",
        province: "Punjab",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BSc Agriculture", "BS Education", "BBA", "Pharm-D"],
        sectors: ["IT", "Agriculture", "Education", "Business", "Health"],
        feePKRPerYear: { min: 35e3, max: 11e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.bzu.edu.pk/"
      },
      {
        slug: "pmas-aau",
        name: "PMAS Arid Agriculture University",
        city: "Rawalpindi",
        district: "Rawalpindi",
        province: "Punjab",
        type: "agriculture",
        sector: "public",
        programs: ["BSc (Hons) Agriculture", "DVM", "BS Computer Science", "BS Food Science"],
        sectors: ["Agriculture", "IT"],
        feePKRPerYear: { min: 5e4, max: 12e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uaar.edu.pk/"
      },
      // ---------------- Khyber Pakhtunkhwa ----------------
      {
        slug: "university-of-peshawar",
        name: "University of Peshawar",
        city: "Peshawar",
        district: "Peshawar",
        province: "Khyber Pakhtunkhwa",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Education", "BS Journalism", "BS Social Work", "Pharm-D"],
        sectors: ["IT", "Education", "Media", "Public Service", "Health"],
        feePKRPerYear: { min: 4e4, max: 11e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uop.edu.pk/"
      },
      {
        slug: "uet-peshawar",
        name: "UET Peshawar",
        city: "Peshawar",
        district: "Peshawar",
        province: "Khyber Pakhtunkhwa",
        type: "engineering",
        sector: "public",
        programs: ["BSc Civil", "BSc Electrical", "BSc Mechanical", "BS Computer Science"],
        sectors: ["Engineering", "IT", "Energy"],
        feePKRPerYear: { min: 7e4, max: 16e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: ["etea"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uetpeshawar.edu.pk/"
      },
      {
        slug: "aup",
        name: "The University of Agriculture Peshawar",
        city: "Peshawar",
        district: "Peshawar",
        province: "Khyber Pakhtunkhwa",
        type: "agriculture",
        sector: "public",
        programs: ["BSc (Hons) Agriculture", "BS Food Science", "BS Agricultural Engineering"],
        sectors: ["Agriculture"],
        feePKRPerYear: { min: 4e4, max: 1e5 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.aup.edu.pk/"
      },
      // ---------------- Balochistan ----------------
      {
        slug: "university-of-balochistan",
        name: "University of Balochistan",
        city: "Quetta",
        district: "Quetta",
        province: "Balochistan",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Education", "BS Social Work", "BS Economics", "Pharm-D"],
        sectors: ["IT", "Education", "Public Service", "Business", "Health"],
        feePKRPerYear: { min: 3e4, max: 9e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.uob.edu.pk/"
      },
      {
        slug: "buitems",
        name: "BUITEMS",
        city: "Quetta",
        district: "Quetta",
        province: "Balochistan",
        type: "engineering",
        sector: "public",
        programs: ["BE Civil", "BE Electrical", "BS Computer Science", "BBA", "BS Biotechnology"],
        sectors: ["Engineering", "IT", "Business"],
        feePKRPerYear: { min: 6e4, max: 15e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://www.buitms.edu.pk/"
      },
      {
        slug: "luawms",
        name: "Lasbela University of Agriculture, Water & Marine Sciences (LUAWMS)",
        city: "Uthal",
        district: "Lasbela",
        province: "Balochistan",
        type: "agriculture",
        sector: "public",
        programs: ["BSc (Hons) Agriculture", "DVM", "BS Marine Sciences", "BS Computer Science"],
        sectors: ["Agriculture", "IT"],
        feePKRPerYear: { min: 3e4, max: 9e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: true,
        girlsHostel: false,
        url: "https://www.luawms.edu.pk/"
      },
      // ---------------- Federal ----------------
      {
        slug: "qau",
        name: "Quaid-i-Azam University",
        city: "Islamabad",
        district: "Islamabad",
        province: "Islamabad",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Mathematics", "BS Physics", "BS Economics", "BS Biology"],
        sectors: ["IT", "Business", "Public Service"],
        feePKRPerYear: { min: 6e4, max: 14e4 },
        admissionWindow: { startMonth: 7, endMonth: 9 },
        entryTests: [],
        hostel: true,
        girlsHostel: true,
        url: "https://qau.edu.pk/"
      },
      {
        slug: "comsats",
        name: "COMSATS University Islamabad",
        city: "Islamabad",
        district: "Islamabad",
        province: "Islamabad",
        type: "university",
        sector: "public",
        programs: ["BS Computer Science", "BS Software Engineering", "BE Electrical", "BBA"],
        sectors: ["IT", "Engineering", "Business"],
        feePKRPerYear: { min: 15e4, max: 3e5 },
        admissionWindow: { startMonth: 6, endMonth: 8 },
        entryTests: ["nts-nat"],
        hostel: true,
        girlsHostel: true,
        url: "https://www.comsats.edu.pk/"
      },
      {
        slug: "nust",
        name: "National University of Sciences & Technology (NUST)",
        city: "Islamabad",
        district: "Islamabad",
        province: "Islamabad",
        type: "engineering",
        sector: "public",
        programs: ["BE Electrical", "BE Mechanical", "BS Computer Science", "BBA", "MBBS"],
        sectors: ["Engineering", "IT", "Business", "Health"],
        feePKRPerYear: { min: 3e5, max: 6e5 },
        admissionWindow: { startMonth: 11, endMonth: 7 },
        entryTests: ["nust-net"],
        hostel: true,
        girlsHostel: true,
        url: "https://nust.edu.pk/"
      },
      {
        slug: "fast-nuces",
        name: "FAST National University (NUCES)",
        city: "Islamabad",
        district: "Islamabad",
        province: "Islamabad",
        type: "university",
        sector: "private",
        programs: ["BS Computer Science", "BS Software Engineering", "BS Artificial Intelligence", "BBA"],
        sectors: ["IT", "Business"],
        feePKRPerYear: { min: 4e5, max: 65e4 },
        admissionWindow: { startMonth: 5, endMonth: 7 },
        entryTests: [],
        hostel: false,
        girlsHostel: false,
        url: "https://www.nu.edu.pk/"
      },
      // ---------------- Vocational / technical networks ----------------
      {
        slug: "stevta",
        name: "Sindh TEVTA institutes (STEVTA)",
        city: "All districts",
        district: null,
        province: "Sindh",
        type: "vocational",
        sector: "public",
        network: true,
        programs: ["DAE (Civil, Electrical, Mechanical)", "Electrician", "Solar PV installation", "Computer (DIT/CIT)", "Dress making", "Auto mechanic"],
        sectors: ["Trades", "Engineering", "Energy", "IT"],
        feePKRPerYear: { min: 0, max: 3e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: false,
        girlsHostel: false,
        url: "https://stevta.gos.pk/"
      },
      {
        slug: "tevta-punjab",
        name: "TEVTA Punjab institutes",
        city: "All districts",
        district: null,
        province: "Punjab",
        type: "vocational",
        sector: "public",
        network: true,
        programs: ["DAE", "Electrician", "Solar technician", "IT courses", "Dress making", "Auto mechanic", "Welding"],
        sectors: ["Trades", "Engineering", "Energy", "IT"],
        feePKRPerYear: { min: 0, max: 3e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: false,
        girlsHostel: false,
        url: "https://www.tevta.gop.pk/"
      },
      {
        slug: "kp-tevta",
        name: "KP TEVTA institutes",
        city: "All districts",
        district: null,
        province: "Khyber Pakhtunkhwa",
        type: "vocational",
        sector: "public",
        network: true,
        programs: ["DAE", "Electrician", "Computer courses", "Dress making", "Auto mechanic"],
        sectors: ["Trades", "Engineering", "IT"],
        feePKRPerYear: { min: 0, max: 3e4 },
        admissionWindow: { startMonth: 8, endMonth: 10 },
        entryTests: [],
        hostel: false,
        girlsHostel: false,
        url: "https://kptevta.gov.pk/"
      },
      {
        slug: "navttc-institutes",
        name: "NAVTTC partner institutes (nationwide)",
        city: "Most districts",
        district: null,
        province: null,
        type: "vocational",
        sector: "public",
        network: true,
        programs: ["Solar PV", "Mobile repair", "IT & freelancing", "Electrician", "Plumbing", "Tailoring", "Livestock & dairy"],
        sectors: ["Trades", "Energy", "IT", "Agriculture"],
        feePKRPerYear: { min: 0, max: 0 },
        admissionWindow: null,
        entryTests: [],
        hostel: false,
        girlsHostel: false,
        url: "https://navttc.gov.pk/"
      }
    ];
  }
});

// data/entryTests.js
var require_entryTests = __commonJS({
  "data/entryTests.js"(exports2, module2) {
    module2.exports = [
      {
        slug: "mdcat",
        name: "MDCAT",
        fullName: "Medical & Dental College Admission Test",
        conductedBy: "Under PMDC policy, conducted by provincial public universities",
        url: "https://pmdc.pk/",
        forPrograms: ["MBBS", "BDS"],
        sectors: ["Health"],
        subjects: ["Biology", "Chemistry", "Physics", "English", "Logical Reasoning"],
        format: "Multiple-choice questions (around 200) based on the FSc Pre-Medical syllabus",
        eligibility: "FSc Pre-Medical (or equivalent) with the minimum marks set by PMDC for that year",
        testWindow: { startMonth: 8, endMonth: 10 },
        prepTips: [
          "Study the official MDCAT syllabus published for the year",
          "Revise FSc Biology and Chemistry textbooks line by line",
          "Practise timed MCQs every day",
          "Use free past-paper practice on YouTube and provincial university websites"
        ],
        practice: [
          { q: "Which organelle is called the 'powerhouse' of the cell?", options: ["Ribosome", "Mitochondrion", "Golgi body", "Nucleus"], answer: 1 },
          { q: "The pH of pure water at 25\xB0C is:", options: ["5", "6", "7", "8"], answer: 2 },
          { q: "SI unit of force is:", options: ["Joule", "Watt", "Newton", "Pascal"], answer: 2 },
          { q: "Which blood cells help in clotting?", options: ["Red blood cells", "Platelets", "Lymphocytes", "Neutrophils"], answer: 1 },
          { q: "Choose the correctly spelled word:", options: ["Recieve", "Receive", "Receeve", "Riceive"], answer: 1 }
        ]
      },
      {
        slug: "ecat",
        name: "ECAT",
        fullName: "Engineering College Admission Test",
        conductedBy: "UET Lahore (for engineering universities in Punjab)",
        url: "https://www.uet.edu.pk/",
        forPrograms: ["BSc / BE Engineering"],
        sectors: ["Engineering", "Energy"],
        subjects: ["Mathematics", "Physics", "Chemistry or Computer Science", "English"],
        format: "Multiple-choice test based on the FSc Pre-Engineering / ICS syllabus",
        eligibility: "FSc Pre-Engineering, ICS (with physics) or DAE with the required marks",
        testWindow: { startMonth: 6, endMonth: 8 },
        prepTips: ["Focus on FSc Maths and Physics numericals", "Practise speed - time is short per question", "Attempt full-length mock tests"],
        practice: [
          { q: "If 2x + 6 = 14, then x =", options: ["3", "4", "5", "6"], answer: 1 },
          { q: "The derivative of x\xB2 is:", options: ["x", "2x", "x\xB2/2", "2"], answer: 1 },
          { q: "Speed of light in vacuum is about:", options: ["3 \xD7 10\u2076 m/s", "3 \xD7 10\u2078 m/s", "3 \xD7 10\xB9\u2070 m/s", "3 \xD7 10\u2074 m/s"], answer: 1 },
          { q: "Ohm's law is V =", options: ["I/R", "IR", "R/I", "I + R"], answer: 1 },
          { q: "sin 90\xB0 =", options: ["0", "1", "1/2", "\u221A3/2"], answer: 1 }
        ]
      },
      {
        slug: "etea",
        name: "ETEA",
        fullName: "Educational Testing & Evaluation Agency test (KP)",
        conductedBy: "ETEA, Government of Khyber Pakhtunkhwa",
        url: "https://etea.edu.pk/",
        forPrograms: ["Engineering", "Medical (KP)", "Some government jobs"],
        sectors: ["Engineering", "Health"],
        subjects: ["Depends on test: Maths/Physics/Chemistry or Biology/Chemistry/Physics, English"],
        format: "Multiple-choice test",
        eligibility: "As announced in each ETEA advertisement",
        testWindow: { startMonth: 7, endMonth: 9 },
        prepTips: ["Download the ETEA syllabus for your test", "Practise MCQs from FSc books"],
        practice: [
          { q: "Which gas do plants take in for photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], answer: 2 },
          { q: "1 kilometre = ? metres", options: ["10", "100", "1,000", "10,000"], answer: 2 },
          { q: "Atomic number of carbon is:", options: ["4", "6", "8", "12"], answer: 1 }
        ]
      },
      {
        slug: "nts-nat",
        name: "NTS NAT",
        fullName: "National Aptitude Test (NTS)",
        conductedBy: "National Testing Service",
        url: "https://www.nts.org.pk/",
        forPrograms: ["Undergraduate admission at many universities"],
        sectors: ["IT", "Business", "Agriculture", "Education", "Public Service"],
        subjects: ["Verbal", "Quantitative", "Analytical", "Subject section by group"],
        format: "Multiple-choice aptitude test; NAT-I for different Intermediate groups",
        eligibility: "Intermediate students / passed (check the university's requirement)",
        testWindow: { startMonth: 5, endMonth: 9 },
        prepTips: ["Practise English vocabulary and analogies", "Revise basic maths: percentages, ratios", "Solve analytical puzzles"],
        practice: [
          { q: "Book is to Reading as Fork is to:", options: ["Drawing", "Writing", "Eating", "Stirring"], answer: 2 },
          { q: "20% of 250 is:", options: ["25", "40", "50", "75"], answer: 2 },
          { q: "Next in series: 2, 5, 10, 17, ...", options: ["24", "26", "28", "30"], answer: 1 },
          { q: "Antonym of 'Generous':", options: ["Kind", "Selfish", "Brave", "Honest"], answer: 1 }
        ]
      },
      {
        slug: "nust-net",
        name: "NUST NET",
        fullName: "NUST Entry Test",
        conductedBy: "NUST",
        url: "https://nust.edu.pk/",
        forPrograms: ["Engineering, computing, business and other NUST programmes"],
        sectors: ["Engineering", "IT", "Business"],
        subjects: ["Mathematics", "Physics", "Chemistry / Computer / Biology", "English", "Intelligence"],
        format: "Computer-based test, offered in several series during the year",
        eligibility: "FSc / A-level / equivalent with required marks",
        testWindow: { startMonth: 12, endMonth: 7 },
        prepTips: ["Register early - several test series run each year", "Practise computer-based MCQs"],
        practice: [
          { q: "Which is a prime number?", options: ["21", "27", "29", "33"], answer: 2 },
          { q: "The unit of electric charge is:", options: ["Volt", "Coulomb", "Ampere", "Ohm"], answer: 1 },
          { q: "log\u2081\u2080 100 =", options: ["1", "2", "10", "100"], answer: 1 }
        ]
      },
      {
        slug: "iba-test",
        name: "IBA Aptitude Test",
        fullName: "IBA Karachi / Sukkur IBA admission test",
        conductedBy: "IBA Karachi and Sukkur IBA University",
        url: "https://www.iba.edu.pk/",
        forPrograms: ["BBA", "BS Computer Science", "BS Accounting & Finance", "other IBA programmes"],
        sectors: ["Business", "IT"],
        subjects: ["English", "Mathematics", "Analytical reasoning"],
        format: "Aptitude test similar in style to SAT; interview for some programmes",
        eligibility: "Intermediate (or appearing) with required marks",
        testWindow: { startMonth: 2, endMonth: 6 },
        prepTips: ["Strengthen English reading comprehension", "Practise SAT-style maths", "Consider IBA's National Talent Hunt Program if you are from a less-privileged area"],
        practice: [
          { q: "A shirt costs Rs 1,200 after a 20% discount. What was the original price?", options: ["Rs 1,400", "Rs 1,440", "Rs 1,500", "Rs 1,600"], answer: 2 },
          { q: "Choose the word closest in meaning to 'Abundant':", options: ["Scarce", "Plentiful", "Hidden", "Rare"], answer: 1 },
          { q: "If all A are B and no B is C, then:", options: ["Some A are C", "No A is C", "All C are A", "Cannot tell"], answer: 1 }
        ]
      },
      {
        slug: "sindh-pre-entry",
        name: "Sindh Universities Pre-Entry Test",
        fullName: "Pre-entry tests of Sindh public universities",
        conductedBy: "Each university (e.g. MUET, University of Sindh, SAU) or a testing service it appoints",
        url: "https://www.muet.edu.pk/",
        forPrograms: ["BS / BE programmes at Sindh public universities"],
        sectors: ["Engineering", "IT", "Agriculture", "Education", "Business", "Public Service"],
        subjects: ["Subject-based MCQs from Intermediate syllabus", "English", "General knowledge (some universities)"],
        format: "Multiple-choice test; merit uses test score + Intermediate marks; district-wise rural/urban quotas apply",
        eligibility: "Intermediate in the required group with minimum marks",
        testWindow: { startMonth: 9, endMonth: 11 },
        prepTips: ["Check the specific university's test pattern", "Keep domicile & PRC ready for the rural/urban quota", "Revise Intermediate textbooks"],
        practice: [
          { q: "The capital of Sindh is:", options: ["Hyderabad", "Karachi", "Sukkur", "Larkana"], answer: 1 },
          { q: "H\u2082O is the chemical formula of:", options: ["Hydrogen", "Salt", "Water", "Oxygen"], answer: 2 },
          { q: "15 \xD7 4 =", options: ["45", "50", "60", "65"], answer: 2 }
        ]
      }
    ];
  }
});

// services/seed.js
var require_seed = __commonJS({
  "services/seed.js"(exports2, module2) {
    var Career = require_career();
    var Scholarship = require_scholarship();
    var Institution = require_institution();
    var EntryTest = require_entryTest();
    var SETS = [
      { name: "careers", Model: Career, data: () => require_careers() },
      { name: "scholarships", Model: Scholarship, data: () => require_scholarships() },
      { name: "institutions", Model: Institution, data: () => require_institutions() },
      { name: "entry tests", Model: EntryTest, data: () => require_entryTests() }
    ];
    async function seedCollection(Model, items, { overwrite = false } = {}) {
      let created = 0;
      let updated = 0;
      for (const item of items) {
        const exists = await Model.exists({ slug: item.slug });
        if (!exists) {
          await Model.create(item);
          created += 1;
        } else if (overwrite) {
          await Model.updateOne({ slug: item.slug }, { $set: item });
          updated += 1;
        }
      }
      return { created, updated, total: items.length };
    }
    async function seedAll2(options = {}) {
      const report = {};
      for (const set of SETS) report[set.name] = await seedCollection(set.Model, set.data(), options);
      return report;
    }
    var seedCareers = (options) => seedCollection(Career, require_careers(), options);
    module2.exports = { seedAll: seedAll2, seedCareers, seedCollection };
  }
});

// data/guides.js
var require_guides = __commonJS({
  "data/guides.js"(exports2, module2) {
    module2.exports = [
      {
        slug: "domicile-prc",
        title: "Domicile and PRC - why they matter",
        keywords: ["domicile", "prc", "quota", "rural", "urban", "district", "dakhla", "admission"],
        body: "Domicile shows which province and district you belong to; PRC (Permanent Residence Certificate) is needed in Sindh and some other places. Many public universities and medical colleges fill seats by district and by rural/urban quota, so these documents can decide which seats you compete for. They are issued by the Deputy Commissioner's office of your district. Apply early because it can take several weeks. Keep several attested copies."
      },
      {
        slug: "admission-documents",
        title: "Documents usually needed for admission",
        keywords: ["documents", "kagzat", "admission", "form", "certificate"],
        body: "Most admissions ask for: Matric and Intermediate mark sheets and certificates, CNIC or B-Form, father's/guardian's CNIC, domicile and PRC, character certificate from last institution, passport-size photos, and the entry test result if required. For need-based aid also keep income proof and utility bills. Always check the university's own prospectus for the final list."
      },
      {
        slug: "how-to-get-scholarship",
        title: "How to improve your chances of getting a scholarship",
        keywords: ["scholarship", "wazifa", "need based", "financial aid", "fee", "paisa"],
        body: "1) Get admission first - most need-based scholarships are given through the university's Financial Aid Office. 2) Prepare honest income documents (salary slip or affidavit, utility bills). 3) Apply to several schemes: HEC need-based, provincial endowment funds (SEEF, PEEF, BEEF), university aid and interest-free loans. 4) Meet deadlines - forms usually open in the first semester. 5) Keep good grades because many awards must be renewed each year."
      },
      {
        slug: "low-cost-pathways",
        title: "Low-cost ways to a good career",
        keywords: ["cheap", "low cost", "sasta", "kam kharch", "vocational", "technical", "diploma", "earn soon"],
        body: "If the family needs income soon, short technical courses (3-12 months) from TEVTA or NAVTTC - such as solar installation, electrician, mobile repair, IT or tailoring - are free or very cheap and lead to earning quickly. A 3-year DAE diploma after Matric is a respected technical qualification and can later lead to a B.Tech or BE. Freelancing skills from DigiSkills.pk are free online."
      },
      {
        slug: "girls-education",
        title: "Higher education and careers for girls",
        keywords: ["girls", "larki", "beti", "women", "female", "safe", "hostel", "female education"],
        body: "Many universities have separate girls' hostels and transport. There are women's universities such as Shaheed Benazir Bhutto Women University (Peshawar), Fatima Jinnah Women University (Rawalpindi) and Sardar Bahadur Khan Women's University (Quetta), and PUMHS Nawabshah is a medical university for women. Teaching, nursing, medicine, pharmacy, IT, freelancing, tailoring/fashion and community health work are careers where women are in high demand. Many scholarships reserve a share for girls. Families can visit the campus and hostel before deciding."
      },
      {
        slug: "freelancing-safely",
        title: "Starting freelancing safely",
        keywords: ["freelancing", "online earning", "fiverr", "upwork", "ghar se kamai", "online kaam"],
        body: "Learn one skill properly first (e.g. graphic design, writing, video editing) using free courses like DigiSkills.pk. Build 3-5 sample projects for a portfolio. Make profiles on trusted platforms like Fiverr or Upwork. Never pay anyone who promises guaranteed online income, and never share your bank PIN or OTP. Payments can be received through bank accounts and approved payment services."
      },
      {
        slug: "no-internet-or-laptop",
        title: "Studying without a laptop or good internet",
        keywords: ["no laptop", "no internet", "mobile", "smartphone", "data", "laptop scheme"],
        body: "Many free courses work on a smartphone and can be downloaded on Wi-Fi to watch later. Use the computer lab at your college, a public library or e-Rozgaar / training centres where available. Check the Prime Minister's Laptop Scheme for eligible university students. Study in short daily sessions to save mobile data."
      },
      {
        slug: "choosing-after-matric",
        title: "What to choose after Matric",
        keywords: ["after matric", "matric ke baad", "fsc", "ics", "fa", "icom", "dae", "group"],
        body: "FSc Pre-Medical leads to MBBS, BDS, nursing, pharmacy, DVM, agriculture. FSc Pre-Engineering leads to engineering, computer science and agriculture engineering. ICS leads to computer science and IT. I.Com leads to accounting, banking and business. FA (Arts) leads to education, social sciences, law, media and civil service. DAE (3-year diploma) leads directly to technical jobs and later to B.Tech/BE. Choose based on your interests and marks, not only on what others choose."
      },
      {
        slug: "counselor-help",
        title: "When to talk to a human counselor",
        keywords: ["counselor", "help", "pareshan", "stress", "family pressure", "talk to someone"],
        body: "If you feel very stressed, face family pressure, or have a difficult personal situation, please talk to a trusted teacher, a family elder or a counselor. PakCareer can connect you with a counselor. In an emergency or if you feel unsafe, contact your local emergency services (Rescue 1122 / Police 15)."
      }
    ];
  }
});

// services/calendar.js
var require_calendar = __commonJS({
  "services/calendar.js"(exports2, module2) {
    var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function nextWindow(window, now = /* @__PURE__ */ new Date()) {
      if (!window || !window.startMonth || !window.endMonth) return null;
      const y = now.getFullYear();
      const build = (year) => {
        const opens = new Date(year, window.startMonth - 1, 1);
        const endYear = window.endMonth < window.startMonth ? year + 1 : year;
        const closes = new Date(endYear, window.endMonth, 0, 23, 59, 59);
        return { opens, closes };
      };
      for (const year of [y - 1, y, y + 1]) {
        const w = build(year);
        if (w.closes >= now) return { ...w, isOpen: w.opens <= now };
      }
      return null;
    }
    function windowLabel(window) {
      if (!window) return "Rolling / any time";
      return `Usually ${MONTHS[window.startMonth - 1]} - ${MONTHS[window.endMonth - 1]}`;
    }
    function buildCalendar({ institutions = [], scholarships = [], entryTests = [] }, { province, now = /* @__PURE__ */ new Date(), horizonDays = 365 } = {}) {
      const events = [];
      const horizon = new Date(now.getTime() + horizonDays * 864e5);
      const add = (kind, item, window, extra = {}) => {
        const w = nextWindow(window, now);
        if (!w || w.opens > horizon) return;
        events.push({
          key: `${kind}:${item.slug}`,
          kind,
          slug: item.slug,
          title: extra.title || item.name,
          subtitle: extra.subtitle || "",
          opens: w.opens,
          closes: w.closes,
          isOpen: w.isOpen,
          label: windowLabel(window),
          approximate: true,
          url: item.url
        });
      };
      for (const i of institutions) {
        if (province && i.province && i.province !== province && !i.network) continue;
        add("admission", i, i.admissionWindow, { title: `${i.name} admissions`, subtitle: i.city });
      }
      for (const s of scholarships) {
        if (province && s.provinces?.length && !s.provinces.includes(province)) continue;
        add("scholarship", s, s.typicalWindow, { title: s.name, subtitle: s.provider });
      }
      for (const t of entryTests) add("test", t, t.testWindow, { title: `${t.name} test`, subtitle: t.conductedBy });
      return events.sort((a, b) => a.isOpen === b.isOpen ? a.opens - b.opens : a.isOpen ? -1 : 1);
    }
    module2.exports = { buildCalendar, nextWindow, windowLabel, MONTHS };
  }
});

// services/knowledge.js
var require_knowledge = __commonJS({
  "services/knowledge.js"(exports2, module2) {
    var Career = require_career();
    var Scholarship = require_scholarship();
    var Institution = require_institution();
    var EntryTest = require_entryTest();
    var guides = require_guides();
    var { windowLabel } = require_calendar();
    var SYNONYMS = {
      wazifa: "scholarship",
      wazaif: "scholarship",
      "\u0648\u0638\u06CC\u0641\u06C1": "scholarship",
      "\u0648\u0638\u0627\u0626\u0641": "scholarship",
      "\u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E": "scholarship",
      "\u0627\u0633\u06AA\u0627\u0644\u0631\u0634\u067E": "scholarship",
      scholarships: "scholarship",
      dakhla: "admission",
      daakhla: "admission",
      "\u062F\u0627\u062E\u0644\u06C1": "admission",
      "\u062F\u0627\u062E\u0644\u0627": "admission",
      admissions: "admission",
      "\u0641\u06CC\u0633": "fee",
      fees: "fee",
      kharcha: "fee cost",
      kharch: "fee cost",
      "\u062E\u0631\u0686": "fee cost",
      paisa: "fee need",
      paise: "fee need",
      "\u067E\u06CC\u0633\u06D2": "fee need",
      ghareeb: "need income",
      gharib: "need income",
      "\u063A\u0631\u06CC\u0628": "need income",
      ghurbat: "need income",
      amdani: "income",
      "\u0622\u0645\u062F\u0646\u06CC": "income",
      daktar: "doctor mbbs",
      "\u0688\u0627\u06A9\u0679\u0631": "doctor mbbs",
      "\u068A\u0627\u06AA\u067D\u0631": "doctor mbbs",
      doctor: "doctor mbbs",
      injineer: "engineer engineering",
      "\u0627\u0646\u062C\u06CC\u0646\u0626\u0631": "engineer engineering",
      engineer: "engineer engineering",
      kheti: "agriculture farming",
      zaraat: "agriculture",
      "\u0632\u0631\u0627\u0639\u062A": "agriculture",
      "\u06A9\u06BE\u06CC\u062A\u06CC": "agriculture farming",
      kisan: "agriculture farmer",
      "\u06A9\u0633\u0627\u0646": "agriculture farmer",
      janwar: "livestock veterinary",
      maweshi: "livestock veterinary",
      "\u0645\u0648\u06CC\u0634\u06CC": "livestock veterinary",
      "\u062C\u0627\u0646\u0648\u0631": "livestock veterinary",
      "\u06A9\u0645\u067E\u06CC\u0648\u0679\u0631": "computer it software",
      computer: "computer it software",
      ustad: "teacher teaching",
      "\u0627\u0633\u062A\u0627\u062F": "teacher teaching",
      "\u0679\u06CC\u0686\u0631": "teacher teaching",
      teacher: "teacher teaching",
      "\u0646\u0631\u0633": "nurse nursing",
      nurse: "nurse nursing",
      larki: "girls women",
      larkiyan: "girls women",
      beti: "girls women",
      "\u0644\u0691\u06A9\u06CC": "girls women",
      "\u0644\u0691\u06A9\u06CC\u0648\u06BA": "girls women",
      "\u0628\u06CC\u0679\u06CC": "girls women",
      khawateen: "women girls",
      "\u062E\u0648\u0627\u062A\u06CC\u0646": "women girls",
      naukri: "job career",
      "\u0646\u0648\u06A9\u0631\u06CC": "job career",
      "\u0646\u0648\u06AA\u0631\u064A": "job career",
      rozgar: "job employment",
      "\u0631\u0648\u0632\u06AF\u0627\u0631": "job employment",
      imtihan: "test exam",
      "\u0627\u0645\u062A\u062D\u0627\u0646": "test exam",
      "\u0679\u06CC\u0633\u0679": "test entry",
      "\u0645\u06CC\u0679\u0631\u06A9": "matric",
      "\u0627\u0646\u0679\u0631": "intermediate",
      inter: "intermediate",
      fsc: "intermediate fsc",
      "\u0627\u06CC\u0641": "fsc",
      "\u0633\u0648\u0644\u0631": "solar",
      bijli: "electrician electrical",
      "\u0628\u062C\u0644\u06CC": "electrician electrical",
      silai: "tailoring stitching",
      "\u0633\u0644\u0627\u0626\u06CC": "tailoring stitching",
      "\u06A9\u0691\u06BE\u0627\u0626\u06CC": "embroidery tailoring",
      "\u0641\u0631\u06CC": "freelancing",
      "\u0644\u0627\u0646\u0633\u0646\u06AF": "freelancing",
      online: "online freelancing",
      ghar: "home online",
      "\u06AF\u06BE\u0631": "home",
      "\u06C1\u0627\u0633\u0679\u0644": "hostel",
      "\u0688\u0648\u0645\u06CC\u0633\u0627\u0626\u0644": "domicile",
      tankhwah: "salary",
      tankhwa: "salary",
      "\u062A\u0646\u062E\u0648\u0627\u06C1": "salary",
      "\u06CC\u0648\u0646\u06CC\u0648\u0631\u0633\u0679\u06CC": "university",
      university: "university",
      "\u06A9\u0627\u0644\u062C": "college"
    };
    var STOP = new Set("the a an is are of to in for and or what how which who my me i you your can do does it on with at be ka ki ke hai hain kya ko se mein main mujhe aur ya".split(" "));
    function tokenize(text) {
      const words = String(text || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
      const out = [];
      for (const w of words) {
        if (STOP.has(w)) continue;
        out.push(w);
        if (SYNONYMS[w]) out.push(...SYNONYMS[w].split(" "));
        if (/^[a-z]+s$/.test(w) && w.length > 3) out.push(w.slice(0, -1));
      }
      return out;
    }
    var rs = (n) => `Rs ${Number(n).toLocaleString("en-PK")}`;
    function careerDoc(c) {
      return {
        id: `career:${c.slug}`,
        kind: "career",
        slug: c.slug,
        title: c.title,
        text: [
          `Career: ${c.title}${c.titleUr ? ` (${c.titleUr})` : ""}. Sector: ${c.sector}. Path type: ${c.pathwayType}.`,
          c.summary,
          `Duties: ${(c.duties || []).join("; ")}.`,
          `Qualifications: ${(c.qualifications || []).join("; ")}.`,
          `Education pathway: ${(c.pathway || []).join(" -> ")}.`,
          `Where to study: ${(c.institutions || []).join(", ")}.`,
          c.salaryPKR ? `Indicative salary: ${rs(c.salaryPKR.min)} - ${rs(c.salaryPKR.max)} per month.` : "",
          `Outlook: ${c.outlook}. Regional demand: ${c.regionalDemand || "n/a"}. Study cost: ${c.costLevel}.`
        ].join(" ")
      };
    }
    function scholarshipDoc(s) {
      return {
        id: `scholarship:${s.slug}`,
        kind: "scholarship",
        slug: s.slug,
        title: s.name,
        text: [
          `Scholarship: ${s.name}${s.nameUr ? ` (${s.nameUr})` : ""} by ${s.provider}. Type: ${s.type}.`,
          s.summary,
          `Covers: ${s.coverage}.`,
          `For levels: ${(s.levels || []).join(", ") || "any"}. Provinces: ${(s.provinces || []).join(", ") || "all Pakistan"}.`,
          s.maxIncomeBand ? `Income limit band: ${s.maxIncomeBand}.` : "No income limit.",
          s.minPercentage ? `Minimum marks: ${s.minPercentage}%.` : "",
          `Application window: ${windowLabel(s.typicalWindow)} (approximate).`,
          `Documents: ${(s.documents || []).join("; ")}.`,
          `Steps: ${(s.steps || []).join(" -> ")}.`,
          s.verifyNote || "",
          `Official site: ${s.url}`
        ].join(" ")
      };
    }
    function institutionDoc(i) {
      return {
        id: `institution:${i.slug}`,
        kind: "institution",
        slug: i.slug,
        title: i.name,
        text: [
          `Institution: ${i.name}, ${i.city}${i.province ? `, ${i.province}` : ""}. Type: ${i.type}, ${i.sector}.`,
          `Programmes: ${(i.programs || []).join(", ")}.`,
          i.feePKRPerYear ? `Approximate yearly fee: ${rs(i.feePKRPerYear.min)} - ${rs(i.feePKRPerYear.max)}.` : "",
          `Admissions: ${windowLabel(i.admissionWindow)} (approximate).`,
          i.entryTests?.length ? `Entry tests: ${i.entryTests.join(", ")}.` : "",
          `Hostel: ${i.hostel ? "yes" : "no"}; girls hostel: ${i.girlsHostel ? "yes" : "no"}${i.womenOnly ? "; women only" : ""}.`,
          `Official site: ${i.url}`
        ].join(" ")
      };
    }
    function testDoc(t) {
      return {
        id: `test:${t.slug}`,
        kind: "test",
        slug: t.slug,
        title: t.name,
        text: [
          `Entry test: ${t.name} - ${t.fullName}. Conducted by: ${t.conductedBy}.`,
          `For: ${(t.forPrograms || []).join(", ")}. Subjects: ${(t.subjects || []).join(", ")}.`,
          `Format: ${t.format}. Eligibility: ${t.eligibility}.`,
          `Usually held: ${windowLabel(t.testWindow)} (approximate).`,
          `Preparation tips: ${(t.prepTips || []).join("; ")}.`,
          `Official site: ${t.url}`
        ].join(" ")
      };
    }
    function guideDoc(g) {
      return { id: `guide:${g.slug}`, kind: "guide", slug: g.slug, title: g.title, text: `${g.title}. ${g.body}`, extra: g.keywords.join(" ") };
    }
    var cache = { at: 0, index: null };
    var TTL_MS = 5 * 60 * 1e3;
    function buildIndex(docs) {
      const k1 = 1.4;
      const b = 0.75;
      const tokenized = docs.map((d) => tokenize(`${d.title} ${d.title} ${d.text} ${d.extra || ""}`));
      const df = /* @__PURE__ */ new Map();
      tokenized.forEach((toks) => new Set(toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
      const avgLen = tokenized.reduce((s, t) => s + t.length, 0) / Math.max(1, tokenized.length);
      const N = docs.length;
      return {
        docs,
        search(query, k = 6) {
          const q = [...new Set(tokenize(query))];
          if (!q.length) return [];
          const scored = tokenized.map((toks, i) => {
            const tf = /* @__PURE__ */ new Map();
            toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
            let score = 0;
            for (const term of q) {
              const f = tf.get(term);
              if (!f) continue;
              const idf = Math.log(1 + (N - df.get(term) + 0.5) / (df.get(term) + 0.5));
              score += idf * (f * (k1 + 1) / (f + k1 * (1 - b + b * toks.length / avgLen)));
            }
            return { doc: docs[i], score };
          });
          return scored.filter((s) => s.score > 0).sort((a, b2) => b2.score - a.score).slice(0, k);
        }
      };
    }
    async function getIndex({ fresh = false } = {}) {
      if (!fresh && cache.index && Date.now() - cache.at < TTL_MS) return cache.index;
      const [careers, scholarships, institutions, tests] = await Promise.all([
        Career.find({ active: true }).lean(),
        Scholarship.find({ active: true }).lean(),
        Institution.find({ active: true }).lean(),
        EntryTest.find({ active: true }).lean()
      ]);
      const docs = [
        ...careers.map(careerDoc),
        ...scholarships.map(scholarshipDoc),
        ...institutions.map(institutionDoc),
        ...tests.map(testDoc),
        ...guides.map(guideDoc)
      ];
      cache = { at: Date.now(), index: buildIndex(docs) };
      return cache.index;
    }
    module2.exports = { getIndex, buildIndex, tokenize, careerDoc, scholarshipDoc, institutionDoc, testDoc, guideDoc };
  }
});

// services/counselorAI.js
var require_counselorAI = __commonJS({
  "services/counselorAI.js"(exports2, module2) {
    var sdk = require("@anthropic-ai/sdk");
    var Anthropic = sdk.default ?? sdk;
    var { z } = require("zod");
    var { betaZodOutputFormat } = require("@anthropic-ai/sdk/helpers/beta/zod");
    var { getIndex } = require_knowledge();
    var MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
    var HISTORY_TURNS = 12;
    var AnswerSchema = z.object({
      reply: z.string().describe("The answer shown to the student, in their language and script."),
      language: z.enum(["en", "ur", "sd", "roman_ur"]).describe("Language/script used in the reply."),
      confidence: z.enum(["high", "medium", "low"]).describe("How well the provided knowledge supports the answer."),
      escalate: z.boolean().describe("True if a human counselor should follow up."),
      escalation_category: z.enum(["none", "low_confidence", "sensitive"]),
      escalation_reason: z.string().describe("Short reason for the counselor, in English. Empty if not escalating."),
      source_ids: z.array(z.string()).describe("ids of the <doc> entries actually used, e.g. scholarship:hec-need-based")
    });
    var ANSWER_FORMAT = betaZodOutputFormat(AnswerSchema);
    var SYSTEM_PROMPT = `You are "PakCareer AI Counselor", a friendly career and education guide for students in Pakistan, especially students from rural areas and low-income families. Many users are 14-20 years old, may be first-generation students, may have limited English, and may be reading on a small phone screen.

How to answer:
- Reply in the same language and script as the student's latest message: Urdu script -> Urdu, Sindhi script -> Sindhi, English -> English, Urdu/Sindhi written in Latin letters (Roman Urdu) -> Roman Urdu. Use simple everyday words.
- Keep replies short and practical: usually under 120 words, with a few bullet points or numbered steps when listing things. End with one helpful next step.
- Base facts (eligibility, fees, salaries, dates, test details, institution names) only on the documents inside <knowledge>. These are verified by the PakCareer team. Mention that dates and fees change every year and should be confirmed on the official website when you give them.
- If the knowledge does not cover the question, say honestly that you are not sure, give only general well-established guidance, suggest the official source or a counselor, and set confidence to "low".
- Never invent scholarship names, deadlines, fees, cut-off marks, phone numbers or website addresses.
- Encourage both academic and vocational/technical paths; do not discourage anyone because of gender, family income or rural background.
- Use the <student_profile> to personalise advice when relevant, but do not repeat private details back unnecessarily.

When to involve a human counselor (set escalate=true):
- Sensitive situations: thoughts of self-harm, abuse or harassment, forced marriage, severe family conflict about education, a crisis or feeling unsafe. Respond with care, encourage talking to a trusted adult, mention Rescue 1122 or Police 15 if there is any danger, and use escalation_category "sensitive".
- Your confidence is low on a question that matters for a real decision: use escalation_category "low_confidence".
- The student asks to talk to a human.
Otherwise set escalate=false, escalation_category "none" and escalation_reason "".

In source_ids list only the ids of documents you actually relied on.`;
    var client = null;
    function getClient() {
      if (!isConfigured()) return null;
      if (!client) client = new Anthropic({ maxRetries: 2, timeout: 6e4 });
      return client;
    }
    function isConfigured() {
      return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
    }
    function profileSummary(profile, topCareers = []) {
      if (!profile) return "No student profile selected.";
      const p = profile;
      const grade = p.grades?.[p.grades.length - 1];
      return [
        `Name: ${p.name}`,
        p.age ? `Age: ${p.age}` : null,
        `Gender: ${p.gender || "not given"}`,
        `Education: ${p.educationLevel}${p.group ? ` (${p.group})` : ""}${grade?.percentage ? `, last marks ${grade.percentage}%` : ""}`,
        `Location: ${p.district || "?"}, ${p.province || "?"} (${p.area})`,
        p.family?.familyIncomeBand && p.family.familyIncomeBand !== "unknown" ? `Family income band: ${p.family.familyIncomeBand}` : null,
        p.constraints?.needsToEarnSoon ? "Needs to start earning soon" : null,
        p.constraints?.canRelocate === false ? "Cannot move to another city" : null,
        p.constraints?.device ? `Device: ${p.constraints.device}; internet: ${p.constraints.internet}` : null,
        topCareers.length ? `Top career matches from assessment: ${topCareers.join(", ")}` : "Has not taken the career test yet"
      ].filter(Boolean).join("\n");
    }
    function knowledgeBlock(hits) {
      if (!hits.length) return "<knowledge>No matching documents found.</knowledge>";
      return `<knowledge>
${hits.map((h) => `<doc id="${h.doc.id}" title="${h.doc.title}">
${h.doc.text}
</doc>`).join("\n")}
</knowledge>`;
    }
    function fallbackAnswer(question, hits, reason) {
      const intro = reason === "not_configured" ? "The AI counselor is not switched on yet, but here is what I found in our verified guide:" : "I could not reach the AI counselor right now. Here is what I found in our verified guide:";
      const lines = hits.slice(0, 3).map((h) => {
        const body = h.doc.text.startsWith(`${h.doc.title}. `) ? h.doc.text.slice(h.doc.title.length + 2) : h.doc.text;
        return `\u2022 ${h.doc.title}: ${body.slice(0, 220)}...`;
      });
      return {
        reply: lines.length ? `${intro}

${lines.join("\n\n")}` : `${intro}

No matching information found. A counselor can help you with this question.`,
        language: "en",
        confidence: "low",
        escalate: false,
        escalation_category: "none",
        escalation_reason: "",
        sources: hits.slice(0, 3).map((h) => ({ kind: h.doc.kind, slug: h.doc.slug, title: h.doc.title })),
        ai: false
      };
    }
    async function answer({ history = [], question, profile = null, topCareers = [] }) {
      const index = await getIndex();
      const lastUser = [...history].reverse().find((m) => m.role === "user");
      const hits = index.search(`${question} ${lastUser ? lastUser.content : ""}`, 6);
      const anthropic = getClient();
      if (!anthropic) return fallbackAnswer(question, hits, "not_configured");
      const messages = [
        ...history.slice(-HISTORY_TURNS).map((m) => ({ role: m.role, content: m.content })),
        {
          role: "user",
          content: `<student_profile>
${profileSummary(profile, topCareers)}
</student_profile>
${knowledgeBlock(hits)}
<question>
${question}
</question>`
        }
      ];
      let response;
      try {
        response = await anthropic.beta.messages.create({
          model: MODEL,
          max_tokens: 4e3,
          system: SYSTEM_PROMPT,
          messages,
          output_config: { effort: "low", format: ANSWER_FORMAT },
          // if the main model declines, the API retries on a fallback model in the same call
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          cache_control: { type: "ephemeral" }
        });
      } catch (err) {
        console.error("Claude API error:", err?.status || "", err?.message);
        return fallbackAnswer(question, hits, "api_error");
      }
      if (response.stop_reason === "refusal") {
        return {
          reply: "I'm not able to help with this here. Please talk to a trusted teacher, family member or a PakCareer counselor. If you are in danger, call Rescue 1122 or Police 15.",
          language: "en",
          confidence: "low",
          escalate: true,
          escalation_category: "sensitive",
          escalation_reason: "AI model declined the request",
          sources: [],
          ai: true
        };
      }
      let out;
      try {
        const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
        out = ANSWER_FORMAT.parse(text);
      } catch (err) {
        console.error(`Could not read AI answer (stop_reason=${response.stop_reason}):`, err.message);
        return fallbackAnswer(question, hits, "api_error");
      }
      const byId = new Map(hits.map((h) => [h.doc.id, h.doc]));
      const sources = (out.source_ids || []).map((id) => byId.get(id)).filter(Boolean).map((d) => ({ kind: d.kind, slug: d.slug, title: d.title }));
      return {
        reply: out.reply,
        language: out.language,
        confidence: out.confidence,
        escalate: out.escalate,
        escalation_category: out.escalation_category,
        escalation_reason: out.escalation_reason,
        sources,
        ai: true
      };
    }
    module2.exports = { answer, isConfigured, profileSummary, SYSTEM_PROMPT, AnswerSchema };
  }
});

// models/user.js
var require_user = __commonJS({
  "models/user.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var userSchema = new mongoose.Schema(
      {
        phone: {
          type: String,
          required: true,
          unique: true,
          trim: true
        },
        name: {
          type: String,
          required: true,
          trim: true
        },
        email: {
          type: String,
          trim: true,
          lowercase: true
        },
        role: {
          type: String,
          enum: ["student", "parent", "counselor", "admin"],
          default: "student"
        },
        language: {
          type: String,
          enum: ["en", "ur", "sd"],
          default: "en"
        },
        lastLoginAt: Date
      },
      { timestamps: true }
    );
    userSchema.methods.toPublic = function toPublic() {
      return {
        id: this._id,
        phone: this.phone,
        name: this.name,
        email: this.email,
        role: this.role,
        language: this.language
      };
    };
    module2.exports = mongoose.model("User", userSchema);
  }
});

// models/otp.js
var require_otp = __commonJS({
  "models/otp.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var otpSchema = new mongoose.Schema(
      {
        phone: { type: String, required: true, index: true },
        codeHash: { type: String, required: true },
        attempts: { type: Number, default: 0 },
        expiresAt: { type: Date, required: true }
      },
      { timestamps: true }
    );
    otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    module2.exports = mongoose.model("Otp", otpSchema);
  }
});

// services/sms.js
var require_sms = __commonJS({
  "services/sms.js"(exports2, module2) {
    function isDevMode() {
      return !process.env.SMS_PROVIDER;
    }
    async function sendSms(phone, text) {
      const provider = process.env.SMS_PROVIDER;
      if (!provider) {
        console.log(`[DEV SMS] to ${phone}: ${text}`);
        return { delivered: false, dev: true };
      }
      throw new Error(`SMS provider "${provider}" is not implemented yet`);
    }
    module2.exports = { sendSms, isDevMode };
  }
});

// services/otp.js
var require_otp2 = __commonJS({
  "services/otp.js"(exports2, module2) {
    var crypto = require("crypto");
    var Otp = require_otp();
    var { sendSms, isDevMode } = require_sms();
    var OTP_TTL_MS = 5 * 60 * 1e3;
    var RESEND_COOLDOWN_MS = 60 * 1e3;
    var MAX_ATTEMPTS = 5;
    var OtpError = class extends Error {
      constructor(message, status = 400) {
        super(message);
        this.status = status;
      }
    };
    function normalizePhone(input) {
      if (!input) return null;
      let p = String(input).replace(/[\s-]/g, "");
      if (p.startsWith("+92")) p = p.slice(3);
      else if (p.startsWith("0092")) p = p.slice(4);
      else if (p.startsWith("92") && p.length === 12) p = p.slice(2);
      else if (p.startsWith("0")) p = p.slice(1);
      return /^3\d{9}$/.test(p) ? `+92${p}` : null;
    }
    function hashCode(phone, code) {
      const secret = process.env.JWT_SECRET || "dev-secret";
      return crypto.createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
    }
    async function requestOtp(phone) {
      const last = await Otp.findOne({ phone }).sort({ createdAt: -1 });
      if (last && Date.now() - last.createdAt.getTime() < RESEND_COOLDOWN_MS) {
        const wait = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - last.createdAt.getTime())) / 1e3);
        throw new OtpError(`Please wait ${wait} seconds before requesting a new code.`, 429);
      }
      const code = String(crypto.randomInt(0, 1e6)).padStart(6, "0");
      await Otp.deleteMany({ phone });
      await Otp.create({ phone, codeHash: hashCode(phone, code), expiresAt: new Date(Date.now() + OTP_TTL_MS) });
      await sendSms(phone, `Your PakCareer code is ${code}. It expires in 5 minutes. Do not share it.`);
      return { expiresIn: OTP_TTL_MS / 1e3, devCode: isDevMode() ? code : void 0 };
    }
    async function verifyOtp(phone, code) {
      const otp = await Otp.findOne({ phone }).sort({ createdAt: -1 });
      if (!otp || otp.expiresAt < /* @__PURE__ */ new Date()) {
        throw new OtpError("Code expired or not found. Please request a new code.");
      }
      if (otp.attempts >= MAX_ATTEMPTS) {
        await otp.deleteOne();
        throw new OtpError("Too many wrong attempts. Please request a new code.", 429);
      }
      const expected = Buffer.from(otp.codeHash, "hex");
      const given = Buffer.from(hashCode(phone, String(code || "").trim()), "hex");
      if (!crypto.timingSafeEqual(expected, given)) {
        otp.attempts += 1;
        await otp.save();
        throw new OtpError("Incorrect code. Please try again.");
      }
      await otp.deleteOne();
      return true;
    }
    module2.exports = { normalizePhone, requestOtp, verifyOtp, OtpError };
  }
});

// middleware/auth.js
var require_auth = __commonJS({
  "middleware/auth.js"(exports2, module2) {
    var jwt = require("jsonwebtoken");
    var User = require_user();
    function signToken(user) {
      return jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: "30d" });
    }
    async function requireAuth(req, res, next) {
      const header = req.headers.authorization || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : null;
      if (!token) return res.status(401).json({ success: false, message: "Please log in." });
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.sub);
        if (!user) return res.status(401).json({ success: false, message: "Account not found." });
        req.user = user;
        next();
      } catch {
        return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
      }
    }
    function requireRole(...roles) {
      return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
          return res.status(403).json({ success: false, message: "You do not have access to this." });
        }
        next();
      };
    }
    module2.exports = { signToken, requireAuth, requireRole };
  }
});

// middleware/rateLimit.js
var require_rateLimit = __commonJS({
  "middleware/rateLimit.js"(exports2, module2) {
    function rateLimit({ windowMs, max, message = "Too many requests. Please try again later.", key = (req) => req.ip }) {
      const hits = /* @__PURE__ */ new Map();
      setInterval(() => {
        const now = Date.now();
        for (const [key2, entry] of hits) if (entry.reset < now) hits.delete(key2);
      }, windowMs).unref();
      return (req, res, next) => {
        const id = key(req);
        const now = Date.now();
        let entry = hits.get(id);
        if (!entry || entry.reset < now) {
          entry = { count: 0, reset: now + windowMs };
          hits.set(id, entry);
        }
        entry.count += 1;
        if (entry.count > max) return res.status(429).json({ success: false, message });
        next();
      };
    }
    module2.exports = rateLimit;
  }
});

// routes/authRoutes.js
var require_authRoutes = __commonJS({
  "routes/authRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var User = require_user();
    var { normalizePhone, requestOtp, verifyOtp, OtpError } = require_otp2();
    var { signToken, requireAuth } = require_auth();
    var rateLimit = require_rateLimit();
    var router = express2.Router();
    var SELF_SIGNUP_ROLES = ["student", "parent"];
    var otpLimiter = rateLimit({ windowMs: 15 * 60 * 1e3, max: 10, message: "Too many code requests. Try again in 15 minutes." });
    var verifyLimiter = rateLimit({ windowMs: 15 * 60 * 1e3, max: 30 });
    function sendError(res, err) {
      if (err instanceof OtpError) return res.status(err.status).json({ success: false, message: err.message });
      throw err;
    }
    router.post("/request-otp", otpLimiter, async (req, res) => {
      const phone = normalizePhone(req.body?.phone);
      if (!phone) {
        return res.status(400).json({ success: false, message: "Enter a valid Pakistani mobile number, e.g. 03001234567." });
      }
      try {
        const existing = await User.exists({ phone });
        const result = await requestOtp(phone);
        res.json({ success: true, phone, isNewUser: !existing, ...result });
      } catch (err) {
        sendError(res, err);
      }
    });
    router.post("/verify-otp", verifyLimiter, async (req, res) => {
      const phone = normalizePhone(req.body?.phone);
      const { code, name, role, language } = req.body || {};
      if (!phone) return res.status(400).json({ success: false, message: "Invalid phone number." });
      let user = await User.findOne({ phone });
      if (!user) {
        if (!name || !String(name).trim()) {
          return res.status(400).json({ success: false, message: "Please enter your name to create an account." });
        }
        if (role && !SELF_SIGNUP_ROLES.includes(role)) {
          return res.status(400).json({ success: false, message: "Invalid account type." });
        }
      }
      try {
        await verifyOtp(phone, code);
      } catch (err) {
        return sendError(res, err);
      }
      if (!user) {
        user = await User.create({
          phone,
          name: String(name).trim().slice(0, 80),
          role: role || "student",
          language: ["en", "ur", "sd"].includes(language) ? language : "en"
        });
      }
      user.lastLoginAt = /* @__PURE__ */ new Date();
      await user.save();
      res.json({ success: true, token: signToken(user), user: user.toPublic() });
    });
    router.get("/me", requireAuth, (req, res) => {
      res.json({ success: true, user: req.user.toPublic() });
    });
    router.patch("/me", requireAuth, async (req, res) => {
      const { name, email, language } = req.body || {};
      if (name !== void 0) {
        if (!String(name).trim()) return res.status(400).json({ success: false, message: "Name cannot be empty." });
        req.user.name = String(name).trim().slice(0, 80);
      }
      if (email !== void 0) req.user.email = String(email).trim().slice(0, 120) || void 0;
      if (language !== void 0 && ["en", "ur", "sd"].includes(language)) req.user.language = language;
      await req.user.save();
      res.json({ success: true, user: req.user.toPublic() });
    });
    module2.exports = router;
  }
});

// models/studentProfile.js
var require_studentProfile = __commonJS({
  "models/studentProfile.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var gradeSchema = new mongoose.Schema(
      {
        level: { type: String, trim: true },
        // Matric, Intermediate, ...
        board: { type: String, trim: true },
        // e.g. BISE Hyderabad
        year: { type: Number },
        percentage: { type: Number, min: 0, max: 100 }
      },
      { _id: false }
    );
    var studentProfileSchema = new mongoose.Schema(
      {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        name: { type: String, required: true, trim: true },
        gender: { type: String, enum: ["female", "male", "other", "prefer_not"], default: "prefer_not" },
        age: { type: Number, min: 8, max: 60 },
        avatar: { type: String, default: "\u{1F393}" },
        // Academic history
        educationLevel: {
          type: String,
          enum: ["Matric", "Intermediate", "DAE Diploma", "Undergraduate"],
          default: "Matric"
        },
        group: { type: String, trim: true },
        // Science, Arts, Pre-Medical, Pre-Engineering, ICS, Commerce...
        grades: [gradeSchema],
        subjects: [{ type: String, trim: true }],
        favouriteSubjects: [{ type: String, trim: true }],
        // Location
        province: { type: String, trim: true },
        district: { type: String, trim: true },
        area: { type: String, enum: ["rural", "urban"], default: "rural" },
        // Family background and constraints
        family: {
          fatherOccupation: { type: String, trim: true },
          motherOccupation: { type: String, trim: true },
          familyIncomeBand: {
            type: String,
            enum: ["below_25k", "25k_50k", "50k_100k", "above_100k", "unknown"],
            default: "unknown"
          },
          siblings: { type: Number, min: 0, max: 20 },
          firstGenerationStudent: { type: Boolean, default: false }
        },
        constraints: {
          canRelocate: { type: Boolean, default: false },
          maxYearlyFeePKR: { type: Number, min: 0 },
          needsToEarnSoon: { type: Boolean, default: false },
          internet: { type: String, enum: ["none", "limited", "mobile", "broadband"], default: "mobile" },
          device: { type: String, enum: ["none", "shared_phone", "smartphone", "computer"], default: "smartphone" }
        },
        // Consent and privacy
        consent: {
          dataProcessing: { type: Boolean, default: false },
          shareWithCounselor: { type: Boolean, default: false },
          shareWithParent: { type: Boolean, default: false },
          isMinor: { type: Boolean, default: true },
          parentConsent: { type: Boolean, default: false },
          guardianName: { type: String, trim: true },
          consentedAt: Date
        },
        language: { type: String, enum: ["en", "ur", "sd"], default: "en" }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("StudentProfile", studentProfileSchema);
  }
});

// models/assessmentResult.js
var require_assessmentResult = __commonJS({
  "models/assessmentResult.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var assessmentResultSchema = new mongoose.Schema(
      {
        profile: { type: mongoose.Schema.Types.ObjectId, ref: "StudentProfile", required: true, index: true },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        version: { type: String, default: "1" },
        answers: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
        scores: {
          riasec: { R: Number, I: Number, A: Number, S: Number, E: Number, C: Number },
          riasecCode: String,
          // e.g. "RIS"
          aptitude: { verbal: Number, numerical: Number, logical: Number, spatial: Number },
          personality: { O: Number, C: Number, E: Number, A: Number, N: Number },
          skills: { technical: Number, agricultural: Number, vocational: Number, soft: Number }
        },
        completedAt: { type: Date, default: Date.now }
      },
      { timestamps: true }
    );
    module2.exports = mongoose.model("AssessmentResult", assessmentResultSchema);
  }
});

// routes/profileRoutes.js
var require_profileRoutes = __commonJS({
  "routes/profileRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var mongoose = require("mongoose");
    var StudentProfile = require_studentProfile();
    var AssessmentResult = require_assessmentResult();
    var { requireAuth } = require_auth();
    var router = express2.Router();
    router.use(requireAuth);
    var MAX_PROFILES_PER_ACCOUNT = 6;
    function pickProfile(body = {}) {
      const out = {};
      const simple = [
        "name",
        "gender",
        "age",
        "avatar",
        "educationLevel",
        "group",
        "subjects",
        "favouriteSubjects",
        "province",
        "district",
        "area",
        "language",
        "grades"
      ];
      for (const k of simple) if (body[k] !== void 0) out[k] = body[k];
      for (const group of ["family", "constraints", "consent"]) {
        if (body[group] && typeof body[group] === "object") {
          for (const [k, v] of Object.entries(body[group])) out[`${group}.${k}`] = v;
        }
      }
      return out;
    }
    function checkConsent(profile) {
      const consent = profile.consent || {};
      if (!consent.dataProcessing) return "Please agree to the privacy terms to continue.";
      const minor = profile.age ? profile.age < 18 : consent.isMinor !== false;
      if (minor && (!consent.parentConsent || !String(consent.guardianName || "").trim())) {
        return "Students under 18 need a parent or guardian's consent and name.";
      }
      return null;
    }
    async function loadOwned(req, res) {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        res.status(404).json({ success: false, message: "Profile not found." });
        return null;
      }
      const profile = await StudentProfile.findOne({ _id: id, owner: req.user._id });
      if (!profile) res.status(404).json({ success: false, message: "Profile not found." });
      return profile;
    }
    router.get("/", async (req, res) => {
      const profiles = await StudentProfile.find({ owner: req.user._id }).sort({ createdAt: 1 });
      const latest = await AssessmentResult.aggregate([
        { $match: { owner: req.user._id } },
        { $sort: { completedAt: -1 } },
        { $group: { _id: "$profile", completedAt: { $first: "$completedAt" }, riasecCode: { $first: "$scores.riasecCode" } } }
      ]);
      const byProfile = Object.fromEntries(latest.map((l) => [String(l._id), l]));
      res.json({
        success: true,
        profiles: profiles.map((p) => ({ ...p.toObject(), lastAssessment: byProfile[String(p._id)] || null }))
      });
    });
    router.post("/", async (req, res) => {
      const count = await StudentProfile.countDocuments({ owner: req.user._id });
      if (count >= MAX_PROFILES_PER_ACCOUNT) {
        return res.status(400).json({ success: false, message: `One phone can have up to ${MAX_PROFILES_PER_ACCOUNT} student profiles.` });
      }
      const profile = new StudentProfile({ owner: req.user._id });
      profile.set(pickProfile(req.body));
      if (profile.age) profile.consent.isMinor = profile.age < 18;
      const consentError = checkConsent(profile);
      if (consentError) return res.status(400).json({ success: false, message: consentError });
      profile.consent.consentedAt = /* @__PURE__ */ new Date();
      await profile.save();
      res.status(201).json({ success: true, profile });
    });
    router.get("/:id", async (req, res) => {
      const profile = await loadOwned(req, res);
      if (profile) res.json({ success: true, profile });
    });
    router.put("/:id", async (req, res) => {
      const profile = await loadOwned(req, res);
      if (!profile) return;
      profile.set(pickProfile(req.body));
      if (profile.age) profile.consent.isMinor = profile.age < 18;
      const consentError = checkConsent(profile);
      if (consentError) return res.status(400).json({ success: false, message: consentError });
      await profile.save();
      res.json({ success: true, profile });
    });
    router.delete("/:id", async (req, res) => {
      const profile = await loadOwned(req, res);
      if (!profile) return;
      await AssessmentResult.deleteMany({ profile: profile._id });
      await profile.deleteOne();
      res.json({ success: true });
    });
    module2.exports = router;
  }
});

// data/assessment.js
var require_assessment = __commonJS({
  "data/assessment.js"(exports2, module2) {
    var VERSION = "1";
    var scales = {
      yesno: [
        { value: 0, en: "No", ur: "\u0646\u06C1\u06CC\u06BA", icon: "\u{1F44E}" },
        { value: 1, en: "Maybe", ur: "\u0634\u0627\u06CC\u062F", icon: "\u{1F914}" },
        { value: 2, en: "Yes", ur: "\u06C1\u0627\u06BA", icon: "\u{1F44D}" }
      ],
      agree: [
        { value: 1, en: "Strongly disagree", ur: "\u0628\u0627\u0644\u06A9\u0644 \u0646\u06C1\u06CC\u06BA", icon: "\u{1F623}" },
        { value: 2, en: "Disagree", ur: "\u0646\u06C1\u06CC\u06BA", icon: "\u{1F641}" },
        { value: 3, en: "Not sure", ur: "\u067E\u062A\u0627 \u0646\u06C1\u06CC\u06BA", icon: "\u{1F610}" },
        { value: 4, en: "Agree", ur: "\u06C1\u0627\u06BA", icon: "\u{1F642}" },
        { value: 5, en: "Strongly agree", ur: "\u0628\u0627\u0644\u06A9\u0644 \u06C1\u0627\u06BA", icon: "\u{1F604}" }
      ],
      skill: [
        { value: 0, en: "I can't yet", ur: "\u0627\u0628\u06BE\u06CC \u0646\u06C1\u06CC\u06BA \u0622\u062A\u0627", icon: "\u{1F331}" },
        { value: 1, en: "A little", ur: "\u062A\u06BE\u0648\u0691\u0627 \u0622\u062A\u0627 \u06C1\u06D2", icon: "\u{1F33F}" },
        { value: 2, en: "Yes, well", ur: "\u0627\u0686\u06BE\u06CC \u0637\u0631\u062D \u0622\u062A\u0627 \u06C1\u06D2", icon: "\u{1F333}" }
      ]
    };
    var riasecInfo = {
      R: { en: "Realistic - working with hands, tools, machines, animals or land", ur: "\u0639\u0645\u0644\u06CC \u06A9\u0627\u0645 - \u06C1\u0627\u062A\u06BE\u0648\u06BA\u060C \u0627\u0648\u0632\u0627\u0631\u060C \u0645\u0634\u06CC\u0646\u0648\u06BA\u060C \u062C\u0627\u0646\u0648\u0631\u0648\u06BA \u06CC\u0627 \u0632\u0645\u06CC\u0646 \u06A9\u06D2 \u0633\u0627\u062A\u06BE" },
      I: { en: "Investigative - science, research and solving problems", ur: "\u062A\u062D\u0642\u06CC\u0642\u06CC - \u0633\u0627\u0626\u0646\u0633\u060C \u062A\u062D\u0642\u06CC\u0642 \u0627\u0648\u0631 \u0645\u0633\u0627\u0626\u0644 \u062D\u0644 \u06A9\u0631\u0646\u0627" },
      A: { en: "Artistic - creating, designing, writing and expressing", ur: "\u062A\u062E\u0644\u06CC\u0642\u06CC - \u0688\u06CC\u0632\u0627\u0626\u0646\u060C \u0644\u06A9\u06BE\u0646\u0627 \u0627\u0648\u0631 \u0641\u0646" },
      S: { en: "Social - helping, teaching and caring for people", ur: "\u0633\u0645\u0627\u062C\u06CC - \u0644\u0648\u06AF\u0648\u06BA \u06A9\u06CC \u0645\u062F\u062F\u060C \u062A\u0639\u0644\u06CC\u0645 \u0627\u0648\u0631 \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644" },
      E: { en: "Enterprising - leading, selling and starting businesses", ur: "\u06A9\u0627\u0631\u0648\u0628\u0627\u0631\u06CC - \u0642\u06CC\u0627\u062F\u062A\u060C \u0641\u0631\u0648\u062E\u062A \u0627\u0648\u0631 \u06A9\u0627\u0631\u0648\u0628\u0627\u0631" },
      C: { en: "Conventional - organising, records, numbers and accuracy", ur: "\u0645\u0646\u0638\u0645 \u06A9\u0627\u0645 - \u0631\u06CC\u06A9\u0627\u0631\u0688\u060C \u062D\u0633\u0627\u0628 \u0627\u0648\u0631 \u062A\u0631\u062A\u06CC\u0628" }
    };
    var interest = [
      // Realistic
      { id: "r1", type: "R", icon: "\u{1F69C}", en: "Would you enjoy repairing a tractor, motorcycle or water pump?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0679\u0631\u06CC\u06A9\u0679\u0631\u060C \u0645\u0648\u0679\u0631 \u0633\u0627\u0626\u06CC\u06A9\u0644 \u06CC\u0627 \u067E\u0627\u0646\u06CC \u06A9\u06CC \u0645\u0648\u0679\u0631 \u0679\u06BE\u06CC\u06A9 \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u06D2 \u06AF\u0627\u061F" },
      { id: "r2", type: "R", icon: "\u{1F331}", en: "Would you like to grow crops or look after animals on a farm?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u06BE\u06CC\u062A \u0645\u06CC\u06BA \u0641\u0635\u0644 \u0627\u06AF\u0627\u0646\u0627 \u06CC\u0627 \u062C\u0627\u0646\u0648\u0631\u0648\u06BA \u06A9\u06CC \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u06CC\u06BA \u06AF\u06D2\u061F" },
      { id: "r3", type: "R", icon: "\u{1F50C}", en: "Would you enjoy fixing electric wiring or installing solar panels?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0628\u062C\u0644\u06CC \u06A9\u06CC \u0648\u0627\u0626\u0631\u0646\u06AF \u0679\u06BE\u06CC\u06A9 \u06A9\u0631\u0646\u0627 \u06CC\u0627 \u0633\u0648\u0644\u0631 \u067E\u06CC\u0646\u0644 \u0644\u06AF\u0627\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u06D2 \u06AF\u0627\u061F" },
      { id: "r4", type: "R", icon: "\u{1F528}", en: "Do you like making or building things with your hands?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0627\u067E\u0646\u06D2 \u06C1\u0627\u062A\u06BE\u0648\u06BA \u0633\u06D2 \u0686\u06CC\u0632\u06CC\u06BA \u0628\u0646\u0627\u0646\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u061F" },
      // Investigative
      { id: "i1", type: "I", icon: "\u{1F52C}", en: "Would you like to find out why a crop is getting a disease?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06CC\u06C1 \u062C\u0627\u0646\u0646\u0627 \u0686\u0627\u06C1\u06CC\u06BA \u06AF\u06D2 \u06A9\u06C1 \u0641\u0635\u0644 \u06A9\u0648 \u0628\u06CC\u0645\u0627\u0631\u06CC \u06A9\u06CC\u0648\u06BA \u0644\u06AF \u0631\u06C1\u06CC \u06C1\u06D2\u061F" },
      { id: "i2", type: "I", icon: "\u{1F9EE}", en: "Do you enjoy solving maths or science problems?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0631\u06CC\u0627\u0636\u06CC \u06CC\u0627 \u0633\u0627\u0626\u0646\u0633 \u06A9\u06D2 \u0633\u0648\u0627\u0644 \u062D\u0644 \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u062A\u0627 \u06C1\u06D2\u061F" },
      { id: "i3", type: "I", icon: "\u{1FA7A}", en: "Are you curious about how the human body and medicines work?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u062C\u0627\u0646\u0646\u0627 \u0686\u0627\u06C1\u062A\u06D2 \u06C1\u06CC\u06BA \u06A9\u06C1 \u0627\u0646\u0633\u0627\u0646\u06CC \u062C\u0633\u0645 \u0627\u0648\u0631 \u062F\u0648\u0627\u0626\u06CC\u06BA \u06A9\u06CC\u0633\u06D2 \u06A9\u0627\u0645 \u06A9\u0631\u062A\u06CC \u06C1\u06CC\u06BA\u061F" },
      { id: "i4", type: "I", icon: "\u{1F4BB}", en: "Would you like to learn how computers and mobile apps work inside?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0633\u06CC\u06A9\u06BE\u0646\u0627 \u0686\u0627\u06C1\u06CC\u06BA \u06AF\u06D2 \u06A9\u06C1 \u06A9\u0645\u067E\u06CC\u0648\u0679\u0631 \u0627\u0648\u0631 \u0645\u0648\u0628\u0627\u0626\u0644 \u0627\u06CC\u067E\u0633 \u0627\u0646\u062F\u0631 \u0633\u06D2 \u06A9\u06CC\u0633\u06D2 \u06A9\u0627\u0645 \u06A9\u0631\u062A\u06CC \u06C1\u06CC\u06BA\u061F" },
      // Artistic
      { id: "a1", type: "A", icon: "\u{1F3A8}", en: "Do you enjoy drawing, painting or designing patterns?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0688\u0631\u0627\u0626\u0646\u06AF\u060C \u067E\u06CC\u0646\u0679\u0646\u06AF \u06CC\u0627 \u0688\u06CC\u0632\u0627\u0626\u0646 \u0628\u0646\u0627\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u062A\u0627 \u06C1\u06D2\u061F" },
      { id: "a2", type: "A", icon: "\u{1F9F5}", en: "Would you like to design clothes, embroidery or handicrafts?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u067E\u0691\u06D2\u060C \u06A9\u0691\u06BE\u0627\u0626\u06CC \u06CC\u0627 \u062F\u0633\u062A\u06A9\u0627\u0631\u06CC \u0688\u06CC\u0632\u0627\u0626\u0646 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u06CC\u06BA \u06AF\u06D2\u061F" },
      { id: "a3", type: "A", icon: "\u270D\uFE0F", en: "Do you like writing stories, poems or articles?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u06A9\u06C1\u0627\u0646\u06CC\u0627\u06BA\u060C \u0634\u0627\u0639\u0631\u06CC \u06CC\u0627 \u0645\u0636\u0627\u0645\u06CC\u0646 \u0644\u06A9\u06BE\u0646\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u061F" },
      { id: "a4", type: "A", icon: "\u{1F3AC}", en: "Would you enjoy making videos or posts for YouTube or Facebook?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u06CC\u0648\u0679\u06CC\u0648\u0628 \u06CC\u0627 \u0641\u06CC\u0633 \u0628\u06A9 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0648\u06CC\u0688\u06CC\u0648\u0632 \u0628\u0646\u0627\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u06D2 \u06AF\u0627\u061F" },
      // Social
      { id: "s1", type: "S", icon: "\u{1F4DA}", en: "Do you enjoy teaching or helping younger children study?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0686\u06BE\u0648\u0679\u06D2 \u0628\u0686\u0648\u06BA \u06A9\u0648 \u067E\u0691\u06BE\u0627\u0646\u0627 \u06CC\u0627 \u0627\u0646 \u06A9\u06CC \u0645\u062F\u062F \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u062A\u0627 \u06C1\u06D2\u061F" },
      { id: "s2", type: "S", icon: "\u{1F912}", en: "Would you like to take care of sick people?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0628\u06CC\u0645\u0627\u0631 \u0644\u0648\u06AF\u0648\u06BA \u06A9\u06CC \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u06CC\u06BA \u06AF\u06D2\u061F" },
      { id: "s3", type: "S", icon: "\u{1F5E3}\uFE0F", en: "Do people come to you to share their problems?", ur: "\u06A9\u06CC\u0627 \u0644\u0648\u06AF \u0627\u067E\u0646\u06CC \u067E\u0631\u06CC\u0634\u0627\u0646\u06CC\u0627\u06BA \u0628\u062A\u0627\u0646\u06D2 \u0622\u067E \u06A9\u06D2 \u067E\u0627\u0633 \u0622\u062A\u06D2 \u06C1\u06CC\u06BA\u061F" },
      { id: "s4", type: "S", icon: "\u{1F91D}", en: "Would you like to work for the welfare of your village or community?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0627\u067E\u0646\u06D2 \u06AF\u0627\u0624\u06BA \u06CC\u0627 \u0628\u0631\u0627\u062F\u0631\u06CC \u06A9\u06CC \u0628\u06C1\u062A\u0631\u06CC \u06A9\u06D2 \u0644\u06CC\u06D2 \u06A9\u0627\u0645 \u06A9\u0631\u0646\u0627 \u0686\u0627\u06C1\u06CC\u06BA \u06AF\u06D2\u061F" },
      // Enterprising
      { id: "e1", type: "E", icon: "\u{1F6D2}", en: "Would you like to start your own shop or small business?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0627\u067E\u0646\u06CC \u062F\u06A9\u0627\u0646 \u06CC\u0627 \u0686\u06BE\u0648\u0679\u0627 \u06A9\u0627\u0631\u0648\u0628\u0627\u0631 \u0634\u0631\u0648\u0639 \u06A9\u0631\u0646\u0627 \u0686\u0627\u06C1\u06CC\u06BA \u06AF\u06D2\u061F" },
      { id: "e2", type: "E", icon: "\u{1F4E3}", en: "Do you enjoy convincing others or leading a group?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u062F\u0648\u0633\u0631\u0648\u06BA \u06A9\u0648 \u0642\u0627\u0626\u0644 \u06A9\u0631\u0646\u0627 \u06CC\u0627 \u06AF\u0631\u0648\u067E \u06A9\u06CC \u0642\u06CC\u0627\u062F\u062A \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u062A\u0627 \u06C1\u06D2\u061F" },
      { id: "e3", type: "E", icon: "\u{1F4B0}", en: "Would you enjoy selling products online or in a market?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0622\u0646 \u0644\u0627\u0626\u0646 \u06CC\u0627 \u0628\u0627\u0632\u0627\u0631 \u0645\u06CC\u06BA \u0686\u06CC\u0632\u06CC\u06BA \u0628\u06CC\u0686\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u06D2 \u06AF\u0627\u061F" },
      { id: "e4", type: "E", icon: "\u{1F3DB}\uFE0F", en: "Would you like to become an officer who makes important decisions?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0627\u06CC\u0633\u0627 \u0627\u0641\u0633\u0631 \u0628\u0646\u0646\u0627 \u0686\u0627\u06C1\u06CC\u06BA \u06AF\u06D2 \u062C\u0648 \u0627\u06C1\u0645 \u0641\u06CC\u0635\u0644\u06D2 \u06A9\u0631\u06D2\u061F" },
      // Conventional
      { id: "c1", type: "C", icon: "\u{1F4D2}", en: "Do you like keeping accounts or records neat and correct?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u062D\u0633\u0627\u0628 \u06A9\u062A\u0627\u0628 \u06CC\u0627 \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0635\u0627\u0641 \u0627\u0648\u0631 \u062F\u0631\u0633\u062A \u0631\u06A9\u06BE\u0646\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u061F" },
      { id: "c2", type: "C", icon: "\u{1F4CA}", en: "Would you enjoy working with numbers in Excel or registers?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0627\u06CC\u06A9\u0633\u0644 \u06CC\u0627 \u0631\u062C\u0633\u0679\u0631 \u0645\u06CC\u06BA \u0627\u0639\u062F\u0627\u062F \u06A9\u06D2 \u0633\u0627\u062A\u06BE \u06A9\u0627\u0645 \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u06D2 \u06AF\u0627\u061F" },
      { id: "c3", type: "C", icon: "\u{1F5C2}\uFE0F", en: "Do you like following clear rules and step-by-step instructions?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u06A9\u0648 \u0648\u0627\u0636\u062D \u0627\u0635\u0648\u0644\u0648\u06BA \u0627\u0648\u0631 \u0645\u0631\u062D\u0644\u06C1 \u0648\u0627\u0631 \u06C1\u062F\u0627\u06CC\u0627\u062A \u067E\u0631 \u0639\u0645\u0644 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u061F" },
      { id: "c4", type: "C", icon: "\u{1F3E6}", en: "Would you like to work in a bank or office?", ur: "\u06A9\u06CC\u0627 \u0622\u067E \u0628\u06CC\u0646\u06A9 \u06CC\u0627 \u062F\u0641\u062A\u0631 \u0645\u06CC\u06BA \u06A9\u0627\u0645 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u06CC\u06BA \u06AF\u06D2\u061F" }
    ];
    var aptitude = [
      // Verbal
      { id: "v1", area: "verbal", icon: "\u{1F4D6}", en: "Which word means the same as 'Rapid'?", ur: "'Rapid' \u06A9\u0627 \u0645\u0637\u0644\u0628 \u06A9\u0633 \u0644\u0641\u0638 \u062C\u06CC\u0633\u0627 \u06C1\u06D2\u061F", options: ["Slow", "Fast", "Heavy", "Quiet"], answer: 1 },
      { id: "v2", area: "verbal", icon: "\u{1F4D6}", en: "Farmer is to Field as Teacher is to ...", ur: "\u06A9\u0633\u0627\u0646 \u06A9\u0627 \u062A\u0639\u0644\u0642 \u06A9\u06BE\u06CC\u062A \u0633\u06D2 \u06C1\u06D2\u060C \u062A\u0648 \u0627\u0633\u062A\u0627\u062F \u06A9\u0627 \u062A\u0639\u0644\u0642 ... \u0633\u06D2", options: ["Book", "Student", "Classroom", "Pen"], answer: 2 },
      { id: "v3", area: "verbal", icon: "\u{1F4D6}", en: "Which word is the opposite of 'Ancient'?", ur: "'Ancient' \u06A9\u0627 \u0627\u0644\u0679 \u06A9\u0648\u0646 \u0633\u0627 \u0644\u0641\u0638 \u06C1\u06D2\u061F", options: ["Old", "Modern", "Large", "Broken"], answer: 1 },
      // Numerical
      { id: "n1", area: "numerical", icon: "\u{1F522}", en: "A farmer sells 12 kg of tomatoes at Rs 80 per kg. How much does he earn?", ur: "\u0627\u06CC\u06A9 \u06A9\u0633\u0627\u0646 80 \u0631\u0648\u067E\u06D2 \u0641\u06CC \u06A9\u0644\u0648 \u06A9\u06D2 \u062D\u0633\u0627\u0628 \u0633\u06D2 12 \u06A9\u0644\u0648 \u0679\u0645\u0627\u0679\u0631 \u0628\u06CC\u0686\u062A\u0627 \u06C1\u06D2\u06D4 \u0627\u0633\u06D2 \u06A9\u062A\u0646\u06D2 \u067E\u06CC\u0633\u06D2 \u0645\u0644\u06CC\u06BA \u06AF\u06D2\u061F", options: ["Rs 860", "Rs 960", "Rs 920", "Rs 1,060"], answer: 1 },
      { id: "n2", area: "numerical", icon: "\u{1F522}", en: "What comes next: 3, 6, 12, 24, ...?", ur: "\u0627\u06AF\u0644\u0627 \u0646\u0645\u0628\u0631 \u06A9\u06CC\u0627 \u06C1\u0648\u06AF\u0627: 3\u060C 6\u060C 12\u060C 24\u060C ...\u061F", options: ["30", "36", "48", "28"], answer: 2 },
      { id: "n3", area: "numerical", icon: "\u{1F522}", en: "A bag of fertiliser costs Rs 4,000. With a 25% discount, what is the price?", ur: "\u06A9\u06BE\u0627\u062F \u06A9\u06CC \u0627\u06CC\u06A9 \u0628\u0648\u0631\u06CC 4000 \u0631\u0648\u067E\u06D2 \u06A9\u06CC \u06C1\u06D2\u06D4 25\u066A \u0631\u0639\u0627\u06CC\u062A \u06A9\u06D2 \u0628\u0639\u062F \u0642\u06CC\u0645\u062A \u06A9\u06CC\u0627 \u06C1\u0648\u06AF\u06CC\u061F", options: ["Rs 3,000", "Rs 3,250", "Rs 3,500", "Rs 1,000"], answer: 0 },
      // Logical
      { id: "l1", area: "logical", icon: "\u{1F9E9}", en: "All cows are animals. Some animals are black. Which is definitely true?", ur: "\u062A\u0645\u0627\u0645 \u06AF\u0627\u0626\u06CC\u06BA \u062C\u0627\u0646\u0648\u0631 \u06C1\u06CC\u06BA\u06D4 \u06A9\u0686\u06BE \u062C\u0627\u0646\u0648\u0631 \u06A9\u0627\u0644\u06D2 \u06C1\u06CC\u06BA\u06D4 \u06A9\u0648\u0646 \u0633\u06CC \u0628\u0627\u062A \u06CC\u0642\u06CC\u0646\u0627\u064B \u062F\u0631\u0633\u062A \u06C1\u06D2\u061F", options: ["All cows are black", "Some cows are black", "Cows are animals", "No cow is black"], answer: 2 },
      { id: "l2", area: "logical", icon: "\u{1F9E9}", en: "Ali is taller than Sara. Sara is taller than Bilal. Who is the shortest?", ur: "\u0639\u0644\u06CC \u0633\u0627\u0631\u06C1 \u0633\u06D2 \u0644\u0645\u0628\u0627 \u06C1\u06D2\u06D4 \u0633\u0627\u0631\u06C1 \u0628\u0644\u0627\u0644 \u0633\u06D2 \u0644\u0645\u0628\u06CC \u06C1\u06D2\u06D4 \u0633\u0628 \u0633\u06D2 \u0686\u06BE\u0648\u0679\u0627 \u06A9\u0648\u0646 \u06C1\u06D2\u061F", options: ["Ali", "Sara", "Bilal", "Can't tell"], answer: 2 },
      { id: "l3", area: "logical", icon: "\u{1F9E9}", en: "If today is Monday, what day will it be after 10 days?", ur: "\u0627\u06AF\u0631 \u0622\u062C \u067E\u06CC\u0631 \u06C1\u06D2 \u062A\u0648 10 \u062F\u0646 \u0628\u0639\u062F \u06A9\u0648\u0646 \u0633\u0627 \u062F\u0646 \u06C1\u0648\u06AF\u0627\u061F", options: ["Wednesday", "Thursday", "Friday", "Sunday"], answer: 1 },
      // Spatial
      { id: "p1", area: "spatial", icon: "\u{1F537}", en: "How many faces (sides) does a cube (like a dice) have?", ur: "\u0627\u06CC\u06A9 \u06A9\u06CC\u0648\u0628 (\u062C\u06CC\u0633\u06D2 \u0644\u0648\u0688\u0648 \u06A9\u0627 \u0688\u0627\u0626\u0633) \u06A9\u06D2 \u06A9\u062A\u0646\u06D2 \u0631\u062E \u06C1\u0648\u062A\u06D2 \u06C1\u06CC\u06BA\u061F", options: ["4", "6", "8", "12"], answer: 1 },
      { id: "p2", area: "spatial", icon: "\u{1F537}", en: "Which shape comes next: \u25B2 \u25B6 \u25BC ...?", ur: "\u0627\u06AF\u0644\u06CC \u0634\u06A9\u0644 \u06A9\u0648\u0646 \u0633\u06CC \u06C1\u0648\u06AF\u06CC: \u25B2 \u25B6 \u25BC ...\u061F", options: ["\u25B2", "\u25B6", "\u25C0", "\u25A0"], answer: 2 },
      { id: "p3", area: "spatial", icon: "\u{1F537}", en: "You face North and turn right twice. Which direction do you face now?", ur: "\u0622\u067E \u0634\u0645\u0627\u0644 \u06A9\u06CC \u0637\u0631\u0641 \u0645\u0646\u06C1 \u06A9\u0631 \u06A9\u06D2 \u062F\u0648 \u0628\u0627\u0631 \u062F\u0627\u0626\u06CC\u06BA \u0645\u0691\u062A\u06D2 \u06C1\u06CC\u06BA\u06D4 \u0627\u0628 \u0622\u067E \u06A9\u0627 \u0645\u0646\u06C1 \u06A9\u0633 \u0637\u0631\u0641 \u06C1\u06D2\u061F", options: ["North", "East", "South", "West"], answer: 2 }
    ];
    var personality = [
      { id: "o1", trait: "O", icon: "\u{1F4A1}", en: "I like trying new ideas and new ways of doing things.", ur: "\u0645\u062C\u06BE\u06D2 \u0646\u0626\u06D2 \u062E\u06CC\u0627\u0644\u0627\u062A \u0627\u0648\u0631 \u06A9\u0627\u0645 \u06A9\u0631\u0646\u06D2 \u06A9\u06D2 \u0646\u0626\u06D2 \u0637\u0631\u06CC\u0642\u06D2 \u0622\u0632\u0645\u0627\u0646\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u06D4" },
      { id: "o2", trait: "O", icon: "\u{1F4A1}", reverse: true, en: "I prefer doing things the same way every time.", ur: "\u0645\u06CC\u06BA \u06C1\u0631 \u0628\u0627\u0631 \u06A9\u0627\u0645 \u0627\u06CC\u06A9 \u06C1\u06CC \u0637\u0631\u06CC\u0642\u06D2 \u0633\u06D2 \u06A9\u0631\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u062A\u0627/\u06A9\u0631\u062A\u06CC \u06C1\u0648\u06BA\u06D4" },
      { id: "c1p", trait: "C", icon: "\u2705", en: "I finish my homework and tasks on time.", ur: "\u0645\u06CC\u06BA \u0627\u067E\u0646\u0627 \u06C1\u0648\u0645 \u0648\u0631\u06A9 \u0627\u0648\u0631 \u06A9\u0627\u0645 \u0648\u0642\u062A \u067E\u0631 \u0645\u06A9\u0645\u0644 \u06A9\u0631\u062A\u0627/\u06A9\u0631\u062A\u06CC \u06C1\u0648\u06BA\u06D4" },
      { id: "c2p", trait: "C", icon: "\u2705", reverse: true, en: "I often leave my things messy or forget tasks.", ur: "\u0645\u06CC\u06BA \u0627\u06A9\u062B\u0631 \u0627\u067E\u0646\u06CC \u0686\u06CC\u0632\u06CC\u06BA \u0628\u06A9\u06BE\u0631\u06CC \u0686\u06BE\u0648\u0691 \u062F\u06CC\u062A\u0627/\u062F\u06CC\u062A\u06CC \u06C1\u0648\u06BA \u06CC\u0627 \u06A9\u0627\u0645 \u0628\u06BE\u0648\u0644 \u062C\u0627\u062A\u0627/\u062C\u0627\u062A\u06CC \u06C1\u0648\u06BA\u06D4" },
      { id: "e1p", trait: "E", icon: "\u{1F389}", en: "I enjoy talking to new people.", ur: "\u0645\u062C\u06BE\u06D2 \u0646\u0626\u06D2 \u0644\u0648\u06AF\u0648\u06BA \u0633\u06D2 \u0628\u0627\u062A \u06A9\u0631\u0646\u0627 \u0627\u0686\u06BE\u0627 \u0644\u06AF\u062A\u0627 \u06C1\u06D2\u06D4" },
      { id: "e2p", trait: "E", icon: "\u{1F389}", reverse: true, en: "I prefer to stay quiet in a group.", ur: "\u0645\u06CC\u06BA \u06AF\u0631\u0648\u067E \u0645\u06CC\u06BA \u062E\u0627\u0645\u0648\u0634 \u0631\u06C1\u0646\u0627 \u067E\u0633\u0646\u062F \u06A9\u0631\u062A\u0627/\u06A9\u0631\u062A\u06CC \u06C1\u0648\u06BA\u06D4" },
      { id: "a1p", trait: "A", icon: "\u{1F49A}", en: "I try to help others even when it is not my job.", ur: "\u0645\u06CC\u06BA \u062F\u0648\u0633\u0631\u0648\u06BA \u06A9\u06CC \u0645\u062F\u062F \u06A9\u0631\u0646\u06D2 \u06A9\u06CC \u06A9\u0648\u0634\u0634 \u06A9\u0631\u062A\u0627/\u06A9\u0631\u062A\u06CC \u06C1\u0648\u06BA \u0686\u0627\u06C1\u06D2 \u06CC\u06C1 \u0645\u06CC\u0631\u0627 \u06A9\u0627\u0645 \u0646\u06C1 \u06C1\u0648\u06D4" },
      { id: "a2p", trait: "A", icon: "\u{1F49A}", reverse: true, en: "I get angry with people easily.", ur: "\u0645\u062C\u06BE\u06D2 \u0644\u0648\u06AF\u0648\u06BA \u067E\u0631 \u062C\u0644\u062F\u06CC \u063A\u0635\u06C1 \u0622 \u062C\u0627\u062A\u0627 \u06C1\u06D2\u06D4" },
      { id: "n1p", trait: "N", icon: "\u{1F327}\uFE0F", en: "I often feel worried or tense.", ur: "\u0645\u06CC\u06BA \u0627\u06A9\u062B\u0631 \u067E\u0631\u06CC\u0634\u0627\u0646 \u06CC\u0627 \u0641\u06A9\u0631\u0645\u0646\u062F \u0631\u06C1\u062A\u0627/\u0631\u06C1\u062A\u06CC \u06C1\u0648\u06BA\u06D4" },
      { id: "n2p", trait: "N", icon: "\u{1F327}\uFE0F", reverse: true, en: "I stay calm when things go wrong.", ur: "\u062C\u0628 \u06A9\u0686\u06BE \u063A\u0644\u0637 \u06C1\u0648 \u062C\u0627\u0626\u06D2 \u062A\u0648 \u0645\u06CC\u06BA \u067E\u0631\u0633\u06A9\u0648\u0646 \u0631\u06C1\u062A\u0627/\u0631\u06C1\u062A\u06CC \u06C1\u0648\u06BA\u06D4" }
    ];
    var skills = [
      // Technical
      { id: "t1", area: "technical", icon: "\u{1F4F1}", en: "Using a smartphone for search, YouTube and WhatsApp", ur: "\u0627\u0633\u0645\u0627\u0631\u0679 \u0641\u0648\u0646 \u067E\u0631 \u0633\u0631\u0686\u060C \u06CC\u0648\u0679\u06CC\u0648\u0628 \u0627\u0648\u0631 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u0627\u0633\u062A\u0639\u0645\u0627\u0644 \u06A9\u0631\u0646\u0627" },
      { id: "t2", area: "technical", icon: "\u{1F5A5}\uFE0F", en: "Using a computer: typing, MS Word or Excel", ur: "\u06A9\u0645\u067E\u06CC\u0648\u0679\u0631 \u0686\u0644\u0627\u0646\u0627: \u0679\u0627\u0626\u067E\u0646\u06AF\u060C \u0627\u06CC\u0645 \u0627\u06CC\u0633 \u0648\u0631\u0688 \u06CC\u0627 \u0627\u06CC\u06A9\u0633\u0644" },
      { id: "t3", area: "technical", icon: "\u2328\uFE0F", en: "Basic programming, website or graphic design", ur: "\u0628\u0646\u06CC\u0627\u062F\u06CC \u067E\u0631\u0648\u06AF\u0631\u0627\u0645\u0646\u06AF\u060C \u0648\u06CC\u0628 \u0633\u0627\u0626\u0679 \u06CC\u0627 \u06AF\u0631\u0627\u0641\u06A9 \u0688\u06CC\u0632\u0627\u0626\u0646" },
      // Agricultural
      { id: "g1", area: "agricultural", icon: "\u{1F33E}", en: "Sowing, watering and harvesting crops", ur: "\u0641\u0635\u0644 \u06A9\u06CC \u0628\u0648\u0627\u0626\u06CC\u060C \u067E\u0627\u0646\u06CC \u062F\u06CC\u0646\u0627 \u0627\u0648\u0631 \u06A9\u0679\u0627\u0626\u06CC" },
      { id: "g2", area: "agricultural", icon: "\u{1F404}", en: "Caring for cows, goats or poultry", ur: "\u06AF\u0627\u0626\u06D2\u060C \u0628\u06A9\u0631\u06CC \u06CC\u0627 \u0645\u0631\u063A\u06CC\u0648\u06BA \u06A9\u06CC \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644" },
      { id: "g3", area: "agricultural", icon: "\u{1F9EA}", en: "Knowing about seeds, fertiliser or pest sprays", ur: "\u0628\u06CC\u062C\u060C \u06A9\u06BE\u0627\u062F \u06CC\u0627 \u0627\u0633\u067E\u0631\u06D2 \u06A9\u06D2 \u0628\u0627\u0631\u06D2 \u0645\u06CC\u06BA \u062C\u0627\u0646\u0646\u0627" },
      // Vocational
      { id: "w1", area: "vocational", icon: "\u{1FAA1}", en: "Stitching, embroidery or handicrafts", ur: "\u0633\u0644\u0627\u0626\u06CC\u060C \u06A9\u0691\u06BE\u0627\u0626\u06CC \u06CC\u0627 \u062F\u0633\u062A\u06A9\u0627\u0631\u06CC" },
      { id: "w2", area: "vocational", icon: "\u{1F527}", en: "Repairing machines, motors or electric items", ur: "\u0645\u0634\u06CC\u0646\u06CC\u06BA\u060C \u0645\u0648\u0679\u0631 \u06CC\u0627 \u0628\u062C\u0644\u06CC \u06A9\u06CC \u0686\u06CC\u0632\u06CC\u06BA \u0679\u06BE\u06CC\u06A9 \u06A9\u0631\u0646\u0627" },
      { id: "w3", area: "vocational", icon: "\u{1F9F1}", en: "Building, carpentry, plumbing or welding work", ur: "\u062A\u0639\u0645\u06CC\u0631\u060C \u0628\u0691\u06BE\u0626\u06CC\u060C \u067E\u0644\u0645\u0628\u0646\u06AF \u06CC\u0627 \u0648\u06CC\u0644\u0688\u0646\u06AF \u06A9\u0627 \u06A9\u0627\u0645" },
      // Soft skills
      { id: "f1", area: "soft", icon: "\u{1F5E3}\uFE0F", en: "Speaking confidently in front of others", ur: "\u062F\u0648\u0633\u0631\u0648\u06BA \u06A9\u06D2 \u0633\u0627\u0645\u0646\u06D2 \u0627\u0639\u062A\u0645\u0627\u062F \u0633\u06D2 \u0628\u0627\u062A \u06A9\u0631\u0646\u0627" },
      { id: "f2", area: "soft", icon: "\u{1F465}", en: "Working well in a team", ur: "\u0679\u06CC\u0645 \u0645\u06CC\u06BA \u0627\u0686\u06BE\u06CC \u0637\u0631\u062D \u06A9\u0627\u0645 \u06A9\u0631\u0646\u0627" },
      { id: "f3", area: "soft", icon: "\u{1F524}", en: "Reading and writing in English", ur: "\u0627\u0646\u06AF\u0631\u06CC\u0632\u06CC \u067E\u0691\u06BE\u0646\u0627 \u0627\u0648\u0631 \u0644\u06A9\u06BE\u0646\u0627" }
    ];
    var sections = [
      { id: "interest", scale: "yesno", en: "Interests", ur: "\u062F\u0644\u0686\u0633\u067E\u06CC\u0627\u06BA", icon: "\u2764\uFE0F", intro: { en: "Tell us what you would enjoy. There are no wrong answers.", ur: "\u0628\u062A\u0627\u0626\u06CC\u06BA \u0622\u067E \u06A9\u0648 \u06A9\u06CC\u0627 \u067E\u0633\u0646\u062F \u06C1\u06D2\u06D4 \u06A9\u0648\u0626\u06CC \u062C\u0648\u0627\u0628 \u063A\u0644\u0637 \u0646\u06C1\u06CC\u06BA \u06C1\u06D2\u06D4" } },
      { id: "aptitude", scale: "choice", en: "Aptitude", ur: "\u0635\u0644\u0627\u062D\u06CC\u062A", icon: "\u{1F9E0}", intro: { en: "Choose the best answer. Take your time.", ur: "\u0628\u06C1\u062A\u0631\u06CC\u0646 \u062C\u0648\u0627\u0628 \u0686\u0646\u06CC\u06BA\u06D4 \u0622\u0631\u0627\u0645 \u0633\u06D2 \u0633\u0648\u0686\u06CC\u06BA\u06D4" } },
      { id: "personality", scale: "agree", en: "Personality", ur: "\u0634\u062E\u0635\u06CC\u062A", icon: "\u{1F642}", intro: { en: "How much is each sentence true for you?", ur: "\u06C1\u0631 \u062C\u0645\u0644\u06C1 \u0622\u067E \u067E\u0631 \u06A9\u062A\u0646\u0627 \u0635\u062D\u06CC\u062D \u06C1\u06D2\u061F" } },
      { id: "skills", scale: "skill", en: "Skills", ur: "\u06C1\u0646\u0631", icon: "\u{1F6E0}\uFE0F", intro: { en: "How well can you do these things today?", ur: "\u0622\u062C \u0622\u067E \u06CC\u06C1 \u06A9\u0627\u0645 \u06A9\u062A\u0646\u06CC \u0627\u0686\u06BE\u06CC \u0637\u0631\u062D \u06A9\u0631 \u0633\u06A9\u062A\u06D2 \u06C1\u06CC\u06BA\u061F" } }
    ];
    module2.exports = { VERSION, scales, riasecInfo, sections, interest, aptitude, personality, skills };
  }
});

// services/scoring.js
var require_scoring = __commonJS({
  "services/scoring.js"(exports2, module2) {
    var bank = require_assessment();
    var RIASEC = ["R", "I", "A", "S", "E", "C"];
    var APTITUDE_AREAS = ["verbal", "numerical", "logical", "spatial"];
    var TRAITS = ["O", "C", "E", "A", "N"];
    var SKILL_AREAS = ["technical", "agricultural", "vocational", "soft"];
    var round = (n) => Math.round(n);
    function num(v) {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }
    function cleanAnswers(answers = {}) {
      const clean = {};
      const missing = [];
      for (const item of bank.interest) {
        const v = num(answers[item.id]);
        if (v === null || v < 0 || v > 2) missing.push(item.id);
        else clean[item.id] = v;
      }
      for (const item of bank.aptitude) {
        const v = num(answers[item.id]);
        if (v !== null && v >= 0 && v < item.options.length) clean[item.id] = v;
      }
      for (const item of bank.personality) {
        const v = num(answers[item.id]);
        if (v === null || v < 1 || v > 5) missing.push(item.id);
        else clean[item.id] = v;
      }
      for (const item of bank.skills) {
        const v = num(answers[item.id]);
        if (v === null || v < 0 || v > 2) missing.push(item.id);
        else clean[item.id] = v;
      }
      return { clean, missing };
    }
    function scoreAnswers(a) {
      const riasec = {};
      for (const t of RIASEC) {
        const items = bank.interest.filter((i) => i.type === t);
        const sum = items.reduce((s, i) => s + (a[i.id] ?? 0), 0);
        riasec[t] = round(sum / (items.length * 2) * 100);
      }
      const riasecCode = [...RIASEC].sort((x, y) => riasec[y] - riasec[x]).slice(0, 3).join("");
      const aptitude = {};
      for (const area of APTITUDE_AREAS) {
        const items = bank.aptitude.filter((i) => i.area === area);
        const correct = items.filter((i) => a[i.id] === i.answer).length;
        aptitude[area] = round(correct / items.length * 100);
      }
      const personality = {};
      for (const trait of TRAITS) {
        const items = bank.personality.filter((i) => i.trait === trait);
        const sum = items.reduce((s, i) => {
          const v = a[i.id] ?? 3;
          return s + (i.reverse ? 6 - v : v);
        }, 0);
        personality[trait] = round((sum / items.length - 1) / 4 * 100);
      }
      const skills = {};
      for (const area of SKILL_AREAS) {
        const items = bank.skills.filter((i) => i.area === area);
        const sum = items.reduce((s, i) => s + (a[i.id] ?? 0), 0);
        skills[area] = round(sum / (items.length * 2) * 100);
      }
      return { riasec, riasecCode, aptitude, personality, skills };
    }
    function publicQuestions() {
      return {
        version: bank.VERSION,
        scales: bank.scales,
        riasecInfo: bank.riasecInfo,
        sections: bank.sections,
        items: {
          interest: bank.interest,
          aptitude: bank.aptitude.map(({ answer, ...rest }) => rest),
          personality: bank.personality.map(({ reverse, ...rest }) => rest),
          skills: bank.skills
        }
      };
    }
    module2.exports = { cleanAnswers, scoreAnswers, publicQuestions, RIASEC, APTITUDE_AREAS, TRAITS, SKILL_AREAS };
  }
});

// services/recommend.js
var require_recommend = __commonJS({
  "services/recommend.js"(exports2, module2) {
    var WEIGHTS = { interest: 0.45, aptitude: 0.25, skills: 0.15, personality: 0.1, subjects: 0.05 };
    var POSITION_WEIGHT = [1, 0.6, 0.35];
    var LABELS = {
      R: { en: "practical, hands-on", ur: "\u0639\u0645\u0644\u06CC \u06A9\u0627\u0645" },
      I: { en: "science and problem-solving", ur: "\u0633\u0627\u0626\u0646\u0633 \u0627\u0648\u0631 \u0645\u0633\u0627\u0626\u0644 \u062D\u0644 \u06A9\u0631\u0646\u06D2" },
      A: { en: "creative", ur: "\u062A\u062E\u0644\u06CC\u0642\u06CC \u06A9\u0627\u0645" },
      S: { en: "helping people", ur: "\u0644\u0648\u06AF\u0648\u06BA \u06A9\u06CC \u0645\u062F\u062F" },
      E: { en: "business and leadership", ur: "\u06A9\u0627\u0631\u0648\u0628\u0627\u0631 \u0627\u0648\u0631 \u0642\u06CC\u0627\u062F\u062A" },
      C: { en: "organised, numbers-based", ur: "\u062D\u0633\u0627\u0628 \u0627\u0648\u0631 \u062A\u0631\u062A\u06CC\u0628 \u0648\u0627\u0644\u06D2 \u06A9\u0627\u0645" },
      verbal: { en: "verbal", ur: "\u0632\u0628\u0627\u0646" },
      numerical: { en: "numerical", ur: "\u062D\u0633\u0627\u0628" },
      logical: { en: "logical reasoning", ur: "\u0645\u0646\u0637\u0642\u06CC \u0633\u0648\u0686" },
      spatial: { en: "spatial", ur: "\u0634\u06A9\u0644\u0648\u06BA \u0627\u0648\u0631 \u0633\u0645\u062A" },
      technical: { en: "technical / digital", ur: "\u0679\u06CC\u06A9\u0646\u06CC\u06A9\u0644 / \u0688\u06CC\u062C\u06CC\u0679\u0644" },
      agricultural: { en: "farming and livestock", ur: "\u06A9\u06BE\u06CC\u062A\u06CC \u0628\u0627\u0691\u06CC \u0627\u0648\u0631 \u0645\u0648\u06CC\u0634\u06CC" },
      vocational: { en: "hands-on trade", ur: "\u06C1\u0646\u0631 \u0645\u0646\u062F\u06CC" },
      soft: { en: "communication and teamwork", ur: "\u0628\u0627\u062A \u0686\u06CC\u062A \u0627\u0648\u0631 \u0679\u06CC\u0645 \u0648\u0631\u06A9" },
      O: { en: "curiosity", ur: "\u062A\u062C\u0633\u0633" },
      Cp: { en: "discipline", ur: "\u0646\u0638\u0645 \u0648 \u0636\u0628\u0637" },
      Ep: { en: "confidence with people", ur: "\u0644\u0648\u06AF\u0648\u06BA \u0633\u06D2 \u0627\u0639\u062A\u0645\u0627\u062F" },
      Ap: { en: "caring nature", ur: "\u06C1\u0645\u062F\u0631\u062F\u06CC" }
    };
    var TRAIT_LABEL_KEY = { O: "O", C: "Cp", E: "Ep", A: "Ap" };
    function mapEntries(m) {
      if (!m) return [];
      return m instanceof Map ? [...m.entries()] : Object.entries(m);
    }
    function weightedAverage(weights, scores, fallback = 50) {
      let total = 0;
      let wsum = 0;
      for (const [k, w] of mapEntries(weights)) {
        if (!w) continue;
        total += w * (scores[k] ?? 0);
        wsum += w;
      }
      return wsum ? total / wsum : fallback;
    }
    function interestFit(code, riasec) {
      let total = 0;
      let wsum = 0;
      code.split("").slice(0, 3).forEach((t, i) => {
        total += POSITION_WEIGHT[i] * (riasec[t] ?? 0);
        wsum += POSITION_WEIGHT[i];
      });
      return wsum ? total / wsum : 0;
    }
    function subjectFit(careerSubjects = [], profile = {}) {
      const mine = new Set(
        [...profile.subjects || [], ...profile.favouriteSubjects || []].map((s) => s.toLowerCase().trim())
      );
      if (!careerSubjects.length || !mine.size) return 50;
      const hits = careerSubjects.filter((s) => mine.has(s.toLowerCase())).length;
      return Math.min(100, hits / Math.min(careerSubjects.length, 2) * 100);
    }
    function reason(en, ur) {
      return { en, ur };
    }
    function scoreCareer(career, scores, profile = {}) {
      const parts = {
        interest: interestFit(career.riasec, scores.riasec),
        aptitude: weightedAverage(career.aptitudes, scores.aptitude),
        skills: weightedAverage(career.skills, scores.skills),
        personality: weightedAverage(career.personality, scores.personality),
        subjects: subjectFit(career.subjects, profile)
      };
      let fit = Object.entries(WEIGHTS).reduce((s, [k, w]) => s + w * parts[k], 0);
      const reasons = [];
      const considerations = [];
      const c = profile.constraints || {};
      const fam = profile.family || {};
      if (profile.area === "rural" && career.ruralEconomy) {
        fit += 3;
        reasons.push(reason("it is in demand in the rural economy", "\u06CC\u06C1 \u062F\u06CC\u06C1\u06CC \u0645\u0639\u06CC\u0634\u062A \u0645\u06CC\u06BA \u0636\u0631\u0648\u0631\u06CC \u06C1\u06D2"));
      }
      if (career.canStartLocally && c.canRelocate === false) {
        fit += 2;
        reasons.push(reason("you can do it without moving to a big city", "\u0627\u0633 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0628\u0691\u06D2 \u0634\u06C1\u0631 \u062C\u0627\u0646\u0627 \u0636\u0631\u0648\u0631\u06CC \u0646\u06C1\u06CC\u06BA"));
      }
      if (c.needsToEarnSoon) {
        if ((career.yearsToEnter ?? 4) <= 1) {
          fit += 4;
          reasons.push(reason("you can start earning within about a year", "\u062A\u0642\u0631\u06CC\u0628\u0627\u064B \u0627\u06CC\u06A9 \u0633\u0627\u0644 \u0645\u06CC\u06BA \u06A9\u0645\u0627\u0626\u06CC \u0634\u0631\u0648\u0639 \u06C1\u0648 \u0633\u06A9\u062A\u06CC \u06C1\u06D2"));
        } else if ((career.yearsToEnter ?? 0) >= 5) {
          fit -= 4;
          considerations.push(reason("it needs 5+ years of study before you earn", "\u06A9\u0645\u0627\u0626\u06CC \u0633\u06D2 \u067E\u06C1\u0644\u06D2 5 \u0633\u0627\u0644 \u0633\u06D2 \u0632\u06CC\u0627\u062F\u06C1 \u067E\u0691\u06BE\u0627\u0626\u06CC \u0686\u0627\u06C1\u06CC\u06D2"));
        }
      }
      const lowIncome = fam.familyIncomeBand === "below_25k" || fam.familyIncomeBand === "25k_50k";
      if (lowIncome && career.costLevel === "high") {
        fit -= 4;
        considerations.push(reason("study is costly - apply for need-based scholarships (e.g. HEC)", "\u067E\u0691\u06BE\u0627\u0626\u06CC \u0645\u06C1\u0646\u06AF\u06CC \u06C1\u06D2 - \u0646\u06CC\u0688 \u0628\u06CC\u0633\u0688 \u0627\u0633\u06A9\u0627\u0644\u0631\u0634\u067E (\u062C\u06CC\u0633\u06D2 HEC) \u06A9\u06D2 \u0644\u06CC\u06D2 \u0627\u067E\u0644\u0627\u0626\u06CC \u06A9\u0631\u06CC\u06BA"));
      } else if (lowIncome && career.costLevel === "low") {
        fit += 2;
        reasons.push(reason("training is low-cost", "\u062A\u0631\u0628\u06CC\u062A \u06A9\u0645 \u062E\u0631\u0686 \u06C1\u06D2"));
      }
      if (career.minEducation === "Intermediate" && profile.educationLevel === "Matric") {
        considerations.push(reason("you will need to complete Intermediate first", "\u067E\u06C1\u0644\u06D2 \u0627\u0646\u0679\u0631\u0645\u06CC\u0688\u06CC\u0679 \u0645\u06A9\u0645\u0644 \u06A9\u0631\u0646\u0627 \u06C1\u0648\u06AF\u0627"));
      }
      const scoreReasons = [];
      const topType = career.riasec[0];
      if ((scores.riasec[topType] ?? 0) >= 60) {
        scoreReasons.push(
          reason(`your interest in ${LABELS[topType].en} work`, `${LABELS[topType].ur} \u0645\u06CC\u06BA \u0622\u067E \u06A9\u06CC \u062F\u0644\u0686\u0633\u067E\u06CC`)
        );
      }
      const bestApt = mapEntries(career.aptitudes).filter(([, w]) => w >= 0.5).map(([k, w]) => ({ k, v: scores.aptitude[k] ?? 0, w })).filter((x) => x.v >= 67).sort((a, b) => b.w * b.v - a.w * a.v)[0];
      if (bestApt) {
        scoreReasons.push(
          reason(`your high ${LABELS[bestApt.k].en} aptitude`, `\u0622\u067E \u06A9\u06CC \u0627\u0686\u06BE\u06CC ${LABELS[bestApt.k].ur} \u06A9\u06CC \u0635\u0644\u0627\u062D\u06CC\u062A`)
        );
      }
      const bestSkill = mapEntries(career.skills).filter(([, w]) => w >= 0.5).map(([k, w]) => ({ k, v: scores.skills[k] ?? 0, w })).filter((x) => x.v >= 50).sort((a, b) => b.w * b.v - a.w * a.v)[0];
      if (bestSkill) {
        scoreReasons.push(
          reason(`your existing ${LABELS[bestSkill.k].en} skills`, `\u0622\u067E \u06A9\u06D2 \u0645\u0648\u062C\u0648\u062F\u06C1 ${LABELS[bestSkill.k].ur} \u06A9\u06D2 \u06C1\u0646\u0631`)
        );
      }
      const bestTrait = mapEntries(career.personality).filter(([k, w]) => w >= 0.7 && TRAIT_LABEL_KEY[k]).map(([k]) => ({ k, v: scores.personality[k] ?? 0 })).filter((x) => x.v >= 70).sort((a, b) => b.v - a.v)[0];
      if (bestTrait) {
        const l = LABELS[TRAIT_LABEL_KEY[bestTrait.k]];
        scoreReasons.push(reason(`your ${l.en}`, `\u0622\u067E \u06A9\u06CC ${l.ur}`));
      }
      const allReasons = [...scoreReasons, ...reasons].slice(0, 4);
      const fitScore = Math.max(0, Math.min(100, Math.round(fit)));
      const explanation = allReasons.length ? {
        en: `Recommended because of ${joinEn(allReasons.map((r) => r.en))}.`,
        ur: `\u06CC\u06C1 \u0627\u0633 \u0644\u06CC\u06D2 \u062A\u062C\u0648\u06CC\u0632 \u06A9\u06CC\u0627 \u06AF\u06CC\u0627 \u06A9\u06CC\u0648\u0646\u06A9\u06C1 ${allReasons.map((r) => r.ur).join("\u060C ")}\u06D4`
      } : {
        en: "A possible option based on your overall profile.",
        ur: "\u0622\u067E \u06A9\u06CC \u0645\u062C\u0645\u0648\u0639\u06CC \u067E\u0631\u0648\u0641\u0627\u0626\u0644 \u06A9\u06CC \u0628\u0646\u06CC\u0627\u062F \u067E\u0631 \u0627\u06CC\u06A9 \u0645\u0645\u06A9\u0646\u06C1 \u0622\u067E\u0634\u0646\u06D4"
      };
      return {
        career: {
          slug: career.slug,
          title: career.title,
          titleUr: career.titleUr,
          icon: career.icon,
          sector: career.sector,
          pathwayType: career.pathwayType,
          summary: career.summary,
          pathway: career.pathway,
          salaryPKR: career.salaryPKR,
          outlook: career.outlook,
          yearsToEnter: career.yearsToEnter,
          costLevel: career.costLevel,
          ruralEconomy: career.ruralEconomy
        },
        fitScore,
        breakdown: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, Math.round(v)])),
        reasons: allReasons,
        considerations,
        explanation
      };
    }
    function joinEn(list) {
      if (list.length <= 1) return list.join("");
      return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
    }
    function recommend(careers, scores, profile, { limit = 10 } = {}) {
      const ranked = careers.map((c) => scoreCareer(c, scores, profile)).sort((a, b) => b.fitScore - a.fitScore);
      const top = ranked.slice(0, limit);
      const vocationalInTop = top.filter((r) => r.career.pathwayType !== "academic").length;
      if (vocationalInTop < 2) {
        const extra = ranked.slice(limit).filter((r) => r.career.pathwayType !== "academic").slice(0, 2 - vocationalInTop);
        top.splice(top.length - extra.length, extra.length, ...extra);
        top.sort((a, b) => b.fitScore - a.fitScore);
      }
      return top.map((r, i) => ({ rank: i + 1, ...r }));
    }
    module2.exports = { recommend, scoreCareer, WEIGHTS };
  }
});

// routes/assessmentRoutes.js
var require_assessmentRoutes = __commonJS({
  "routes/assessmentRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var mongoose = require("mongoose");
    var StudentProfile = require_studentProfile();
    var AssessmentResult = require_assessmentResult();
    var Career = require_career();
    var { requireAuth } = require_auth();
    var { cleanAnswers, scoreAnswers, publicQuestions } = require_scoring();
    var { recommend } = require_recommend();
    var bank = require_assessment();
    var router = express2.Router();
    router.get("/questions", (req, res) => {
      res.json({ success: true, ...publicQuestions() });
    });
    router.use(requireAuth);
    async function loadOwnedProfile(req, res) {
      const { profileId } = req.params;
      if (!mongoose.isValidObjectId(profileId)) {
        res.status(404).json({ success: false, message: "Profile not found." });
        return null;
      }
      const profile = await StudentProfile.findOne({ _id: profileId, owner: req.user._id });
      if (!profile) res.status(404).json({ success: false, message: "Profile not found." });
      return profile;
    }
    async function buildRecommendations(result, profile, limit) {
      const careers = await Career.find({ active: true }).lean();
      return recommend(careers, result.scores, profile.toObject(), { limit });
    }
    function resultPayload(result) {
      return {
        id: result._id,
        completedAt: result.completedAt,
        scores: result.scores,
        riasecInfo: bank.riasecInfo
      };
    }
    router.post("/:profileId", async (req, res) => {
      const profile = await loadOwnedProfile(req, res);
      if (!profile) return;
      if (!profile.consent?.dataProcessing) {
        return res.status(400).json({ success: false, message: "Consent is required before taking the assessment." });
      }
      const { clean, missing } = cleanAnswers(req.body?.answers);
      if (missing.length) {
        return res.status(400).json({ success: false, message: `Please answer all questions (${missing.length} missing).`, missing });
      }
      const result = await AssessmentResult.create({
        profile: profile._id,
        owner: req.user._id,
        version: bank.VERSION,
        answers: clean,
        scores: scoreAnswers(clean)
      });
      const recommendations = await buildRecommendations(result, profile, 10);
      res.status(201).json({ success: true, result: resultPayload(result), recommendations });
    });
    router.get("/:profileId/latest", async (req, res) => {
      const profile = await loadOwnedProfile(req, res);
      if (!profile) return;
      const result = await AssessmentResult.findOne({ profile: profile._id }).sort({ completedAt: -1 });
      if (!result) return res.json({ success: true, result: null, recommendations: [] });
      const limit = Math.min(Number(req.query.limit) || 10, 30);
      const recommendations = await buildRecommendations(result, profile, limit);
      res.json({ success: true, result: resultPayload(result), recommendations });
    });
    router.get("/:profileId/history", async (req, res) => {
      const profile = await loadOwnedProfile(req, res);
      if (!profile) return;
      const results = await AssessmentResult.find({ profile: profile._id }).sort({ completedAt: -1 }).select("completedAt scores.riasecCode");
      res.json({ success: true, results });
    });
    module2.exports = router;
  }
});

// routes/careerRoutes.js
var require_careerRoutes = __commonJS({
  "routes/careerRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var Career = require_career();
    var router = express2.Router();
    var escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    router.get("/", async (req, res) => {
      const filter = { active: true };
      if (req.query.sector) filter.sector = String(req.query.sector);
      if (req.query.pathway) filter.pathwayType = String(req.query.pathway);
      if (req.query.rural === "true") filter.ruralEconomy = true;
      if (req.query.q) {
        const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), "i");
        filter.$or = [{ title: rx }, { titleUr: rx }, { summary: rx }, { sector: rx }];
      }
      const careers = await Career.find(filter).select("slug title titleUr icon sector pathwayType summary salaryPKR outlook ruralEconomy yearsToEnter costLevel").sort({ title: 1 }).lean();
      res.json({ success: true, careers });
    });
    router.get("/:slug", async (req, res) => {
      const career = await Career.findOne({ slug: String(req.params.slug), active: true }).lean();
      if (!career) return res.status(404).json({ success: false, message: "Career not found." });
      res.json({ success: true, career });
    });
    module2.exports = router;
  }
});

// data/districts.js
var require_districts = __commonJS({
  "data/districts.js"(exports2, module2) {
    module2.exports = {
      // Sindh
      Karachi: [24.86, 67.01],
      Hyderabad: [25.4, 68.37],
      Jamshoro: [25.43, 68.28],
      Thatta: [24.75, 67.92],
      Sujawal: [24.61, 68.08],
      Badin: [24.66, 68.84],
      "Tando Muhammad Khan": [25.12, 68.54],
      "Tando Allahyar": [25.46, 68.72],
      Matiari: [25.6, 68.45],
      Mirpurkhas: [25.53, 69.01],
      Umerkot: [25.36, 69.74],
      Tharparkar: [24.74, 69.8],
      Sanghar: [26.05, 68.95],
      "Shaheed Benazirabad": [26.24, 68.41],
      Nawabshah: [26.24, 68.41],
      "Naushahro Feroze": [26.84, 68.12],
      Dadu: [26.73, 67.78],
      Larkana: [27.56, 68.21],
      "Qambar Shahdadkot": [27.59, 68],
      Khairpur: [27.53, 68.76],
      Sukkur: [27.7, 68.86],
      Ghotki: [28, 69.32],
      Shikarpur: [27.96, 68.64],
      Jacobabad: [28.28, 68.44],
      Kashmore: [28.43, 69.58],
      // Punjab
      Lahore: [31.55, 74.34],
      Faisalabad: [31.42, 73.08],
      Multan: [30.2, 71.47],
      Bahawalpur: [29.4, 71.68],
      Rawalpindi: [33.6, 73.05],
      Gujranwala: [32.16, 74.19],
      Sargodha: [32.08, 72.67],
      Sahiwal: [30.67, 73.11],
      "Dera Ghazi Khan": [30.05, 70.63],
      "Rahim Yar Khan": [28.42, 70.3],
      Muzaffargarh: [30.07, 71.19],
      Bahawalnagar: [29.99, 73.25],
      Layyah: [30.96, 70.94],
      Rajanpur: [29.1, 70.33],
      Okara: [30.81, 73.45],
      Jhang: [31.27, 72.32],
      Mianwali: [32.58, 71.54],
      Sialkot: [32.49, 74.53],
      Vehari: [30.04, 72.35],
      Lodhran: [29.53, 71.63],
      // Khyber Pakhtunkhwa
      Peshawar: [34.01, 71.58],
      Mardan: [34.2, 72.05],
      Swat: [34.77, 72.36],
      Abbottabad: [34.15, 73.21],
      "Dera Ismail Khan": [31.83, 70.9],
      Kohat: [33.59, 71.44],
      Bannu: [32.99, 70.6],
      Chitral: [35.85, 71.79],
      Mansehra: [34.33, 73.2],
      Charsadda: [34.15, 71.74],
      Nowshera: [34.02, 71.98],
      // Balochistan
      Quetta: [30.18, 67],
      Kech: [26, 63.04],
      Turbat: [26, 63.04],
      Khuzdar: [27.8, 66.61],
      Gwadar: [25.12, 62.32],
      Lasbela: [25.81, 66.62],
      Sibi: [29.54, 67.88],
      Zhob: [31.34, 69.45],
      Loralai: [30.37, 68.6],
      Nasirabad: [28.37, 68.35],
      // Federal & regions
      Islamabad: [33.68, 73.05],
      Gilgit: [35.92, 74.31],
      Skardu: [35.3, 75.63],
      Muzaffarabad: [34.37, 73.47],
      Mirpur: [33.15, 73.75]
    };
  }
});

// services/eligibility.js
var require_eligibility = __commonJS({
  "services/eligibility.js"(exports2, module2) {
    var INCOME_ORDER = ["below_25k", "25k_50k", "50k_100k", "above_100k"];
    var LEVELS_FOR = {
      Matric: ["Matric", "Intermediate", "DAE Diploma"],
      Intermediate: ["Intermediate", "Undergraduate"],
      "DAE Diploma": ["DAE Diploma", "Undergraduate"],
      Undergraduate: ["Undergraduate"]
    };
    var INCOME_LABEL = {
      below_25k: "below Rs 25,000",
      "25k_50k": "up to Rs 50,000",
      "50k_100k": "up to Rs 100,000",
      above_100k: "above Rs 100,000"
    };
    function rule(state, en, ur) {
      return { state, en, ur };
    }
    function latestPercentage(profile) {
      const grades = profile.grades || [];
      const withPct = grades.filter((g) => typeof g.percentage === "number");
      return withPct.length ? withPct[withPct.length - 1].percentage : null;
    }
    function matchScholarship(scholarship, profile = {}, careerSectors = []) {
      const s = scholarship;
      const rules = [];
      if (s.levels?.length) {
        const usable = LEVELS_FOR[profile.educationLevel] || [];
        if (usable.some((l) => s.levels.includes(l))) {
          rules.push(rule("pass", `For ${s.levels.join(" / ")} students`, `${s.levels.join(" / ")} \u0637\u0644\u0628\u06C1 \u06A9\u06D2 \u0644\u06CC\u06D2`));
        } else {
          rules.push(rule("fail", `Only for ${s.levels.join(" / ")} level`, `\u0635\u0631\u0641 ${s.levels.join(" / ")} \u06A9\u06D2 \u0644\u06CC\u06D2`));
        }
      }
      if (s.provinces?.length) {
        if (!profile.province) rules.push(rule("unknown", `Needs ${s.provinces.join("/")} domicile - add your province`, `${s.provinces.join("/")} \u0688\u0648\u0645\u06CC\u0633\u0627\u0626\u0644 \u0636\u0631\u0648\u0631\u06CC - \u0627\u067E\u0646\u0627 \u0635\u0648\u0628\u06C1 \u062F\u0631\u062C \u06A9\u0631\u06CC\u06BA`));
        else if (s.provinces.includes(profile.province)) rules.push(rule("pass", `${profile.province} domicile matches`, `${profile.province} \u0688\u0648\u0645\u06CC\u0633\u0627\u0626\u0644 \u062F\u0631\u0633\u062A`));
        else rules.push(rule("fail", `Needs ${s.provinces.join("/")} domicile`, `${s.provinces.join("/")} \u0688\u0648\u0645\u06CC\u0633\u0627\u0626\u0644 \u0636\u0631\u0648\u0631\u06CC`));
      }
      if (s.maxIncomeBand) {
        const band = profile.family?.familyIncomeBand;
        if (!band || band === "unknown") {
          rules.push(rule("unknown", `Family income must be ${INCOME_LABEL[s.maxIncomeBand]} per month - add income in profile`, `\u06AF\u06BE\u0631 \u06A9\u06CC \u0622\u0645\u062F\u0646\u06CC ${INCOME_LABEL[s.maxIncomeBand]} \u0645\u0627\u06C1\u0627\u0646\u06C1 \u06C1\u0648\u0646\u06CC \u0686\u0627\u06C1\u06CC\u06D2`));
        } else if (INCOME_ORDER.indexOf(band) <= INCOME_ORDER.indexOf(s.maxIncomeBand)) {
          rules.push(rule("pass", "Family income is within the limit", "\u06AF\u06BE\u0631 \u06A9\u06CC \u0622\u0645\u062F\u0646\u06CC \u062D\u062F \u06A9\u06D2 \u0627\u0646\u062F\u0631 \u06C1\u06D2"));
        } else {
          rules.push(rule("fail", `Family income must be ${INCOME_LABEL[s.maxIncomeBand]} per month`, `\u06AF\u06BE\u0631 \u06A9\u06CC \u0622\u0645\u062F\u0646\u06CC ${INCOME_LABEL[s.maxIncomeBand]} \u0645\u0627\u06C1\u0627\u0646\u06C1 \u06C1\u0648\u0646\u06CC \u0686\u0627\u06C1\u06CC\u06D2`));
        }
      }
      if (typeof s.minPercentage === "number") {
        const pct = latestPercentage(profile);
        if (pct === null) rules.push(rule("unknown", `Needs at least ${s.minPercentage}% marks - add your marks`, `\u06A9\u0645 \u0627\u0632 \u06A9\u0645 ${s.minPercentage}\u066A \u0646\u0645\u0628\u0631 \u0636\u0631\u0648\u0631\u06CC - \u0627\u067E\u0646\u06D2 \u0646\u0645\u0628\u0631 \u062F\u0631\u062C \u06A9\u0631\u06CC\u06BA`));
        else if (pct >= s.minPercentage) rules.push(rule("pass", `Your ${pct}% meets the ${s.minPercentage}% minimum`, `\u0622\u067E \u06A9\u06D2 ${pct}\u066A \u0646\u0645\u0628\u0631 \u06A9\u0627\u0641\u06CC \u06C1\u06CC\u06BA`));
        else rules.push(rule("fail", `Needs at least ${s.minPercentage}% marks (you have ${pct}%)`, `\u06A9\u0645 \u0627\u0632 \u06A9\u0645 ${s.minPercentage}\u066A \u0646\u0645\u0628\u0631 \u0636\u0631\u0648\u0631\u06CC \u06C1\u06CC\u06BA`));
      }
      if (s.genders?.length) {
        if (!profile.gender || profile.gender === "prefer_not") rules.push(rule("unknown", `Only for ${s.genders.join("/")} students`, `\u0635\u0631\u0641 ${s.genders.join("/")} \u06A9\u06D2 \u0644\u06CC\u06D2`));
        else if (s.genders.includes(profile.gender)) rules.push(rule("pass", "Gender requirement met", "\u0634\u0631\u0637 \u067E\u0648\u0631\u06CC"));
        else rules.push(rule("fail", `Only for ${s.genders.join("/")} students`, `\u0635\u0631\u0641 ${s.genders.join("/")} \u06A9\u06D2 \u0644\u06CC\u06D2`));
      }
      if (s.areas?.includes("rural")) {
        if (profile.area === "rural") rules.push(rule("unknown", "For students from less-developed areas - check if your district is listed", "\u067E\u0633\u0645\u0627\u0646\u062F\u06C1 \u0639\u0644\u0627\u0642\u0648\u06BA \u06A9\u06D2 \u0644\u06CC\u06D2 - \u062F\u06CC\u06A9\u06BE\u06CC\u06BA \u0622\u067E \u06A9\u0627 \u0636\u0644\u0639 \u0641\u06C1\u0631\u0633\u062A \u0645\u06CC\u06BA \u06C1\u06D2 \u06CC\u0627 \u0646\u06C1\u06CC\u06BA"));
        else rules.push(rule("fail", "Mainly for students from rural / less-developed areas", "\u0632\u06CC\u0627\u062F\u06C1 \u062A\u0631 \u062F\u06CC\u06C1\u06CC \u0639\u0644\u0627\u0642\u0648\u06BA \u06A9\u06D2 \u0637\u0644\u0628\u06C1 \u06A9\u06D2 \u0644\u06CC\u06D2"));
      }
      if (s.sectors?.length && careerSectors.length) {
        if (careerSectors.some((x) => s.sectors.includes(x))) {
          rules.push(rule("pass", `Matches your career interests (${s.sectors.join(", ")})`, "\u0622\u067E \u06A9\u06D2 \u06A9\u06CC\u0631\u06CC\u0626\u0631 \u06A9\u06D2 \u0634\u0639\u0628\u06D2 \u0633\u06D2 \u0645\u06CC\u0644 \u06A9\u06BE\u0627\u062A\u0627 \u06C1\u06D2"));
        } else {
          rules.push(rule("unknown", `Mainly for ${s.sectors.join(", ")} fields`, `\u0632\u06CC\u0627\u062F\u06C1 \u062A\u0631 ${s.sectors.join(", ")} \u06A9\u06D2 \u0644\u06CC\u06D2`));
        }
      }
      const status = rules.some((r) => r.state === "fail") ? "not_eligible" : rules.some((r) => r.state === "unknown") ? "maybe" : "eligible";
      return { status, rules };
    }
    var STATUS_ORDER = { eligible: 0, maybe: 1, not_eligible: 2 };
    function matchAll(scholarships, profile, careerSectors) {
      return scholarships.map((s) => ({ scholarship: s, ...matchScholarship(s, profile, careerSectors) })).sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
    }
    module2.exports = { matchScholarship, matchAll, INCOME_ORDER };
  }
});

// services/finder.js
var require_finder = __commonJS({
  "services/finder.js"(exports2, module2) {
    var DISTRICTS = require_districts();
    function coordsFor(name) {
      if (!name) return null;
      const key = Object.keys(DISTRICTS).find((d) => d.toLowerCase() === String(name).trim().toLowerCase());
      return key ? DISTRICTS[key] : null;
    }
    function distanceKm(a, b) {
      if (!a || !b) return null;
      const R = 6371;
      const toRad = (x) => x * Math.PI / 180;
      const dLat = toRad(b[0] - a[0]);
      const dLon = toRad(b[1] - a[1]);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
      return Math.round(2 * R * Math.asin(Math.sqrt(h)));
    }
    function findInstitutions(institutions, options = {}) {
      const origin = coordsFor(options.district);
      const q = (options.q || "").toLowerCase().trim();
      let list = institutions.filter((i) => {
        if (options.province && i.province && i.province !== options.province) return false;
        if (options.type && i.type !== options.type) return false;
        if (options.sector && !(i.sectors || []).includes(options.sector)) return false;
        if (options.maxFee && i.feePKRPerYear?.min > Number(options.maxFee)) return false;
        if (options.womenFriendly && !(i.girlsHostel || i.womenOnly)) return false;
        if (q) {
          const hay = [i.name, i.city, i.district, ...i.programs || []].join(" ").toLowerCase();
          if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
        }
        return true;
      });
      list = list.map((i) => {
        let distance = null;
        let nearby = false;
        if (i.network) {
          nearby = !i.province || !options.province || i.province === options.province;
        } else if (origin) {
          distance = distanceKm(origin, coordsFor(i.district) || coordsFor(i.city));
        }
        return { ...i, distanceKm: distance, nearby };
      });
      return list.sort((a, b) => {
        if (a.nearby !== b.nearby) return a.nearby ? -1 : 1;
        if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
        if (a.distanceKm !== null) return -1;
        if (b.distanceKm !== null) return 1;
        return a.name.localeCompare(b.name);
      });
    }
    module2.exports = { findInstitutions, distanceKm, coordsFor };
  }
});

// routes/helpers.js
var require_helpers = __commonJS({
  "routes/helpers.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var StudentProfile = require_studentProfile();
    var AssessmentResult = require_assessmentResult();
    var Career = require_career();
    var { recommend } = require_recommend();
    async function loadOwnedProfile(req, res, id) {
      if (!id || !mongoose.isValidObjectId(id)) {
        res.status(404).json({ success: false, message: "Profile not found." });
        return null;
      }
      const profile = await StudentProfile.findOne({ _id: id, owner: req.user._id }).lean();
      if (!profile) res.status(404).json({ success: false, message: "Profile not found." });
      return profile;
    }
    async function topCareersFor(profile, limit = 5) {
      if (!profile) return [];
      const result = await AssessmentResult.findOne({ profile: profile._id }).sort({ completedAt: -1 }).lean();
      if (!result) return [];
      const careers = await Career.find({ active: true }).lean();
      return recommend(careers, result.scores, profile, { limit });
    }
    module2.exports = { loadOwnedProfile, topCareersFor };
  }
});

// routes/discoveryRoutes.js
var require_discoveryRoutes = __commonJS({
  "routes/discoveryRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var Scholarship = require_scholarship();
    var Institution = require_institution();
    var EntryTest = require_entryTest();
    var DISTRICTS = require_districts();
    var { requireAuth } = require_auth();
    var { matchAll } = require_eligibility();
    var { findInstitutions } = require_finder();
    var { buildCalendar, windowLabel } = require_calendar();
    var { loadOwnedProfile, topCareersFor } = require_helpers();
    var router = express2.Router();
    var str = (v, max = 80) => v === void 0 || v === null ? void 0 : String(v).slice(0, max);
    var withWindow = (s, field) => ({ ...s, windowLabel: windowLabel(s[field]) });
    router.get("/scholarships", async (req, res) => {
      const filter = { active: true };
      if (req.query.type) filter.type = str(req.query.type);
      let list = await Scholarship.find(filter).sort({ name: 1 }).lean();
      const province = str(req.query.province);
      if (province) list = list.filter((s) => !s.provinces?.length || s.provinces.includes(province));
      const q = str(req.query.q)?.toLowerCase();
      if (q) list = list.filter((s) => `${s.name} ${s.nameUr} ${s.provider} ${s.summary}`.toLowerCase().includes(q));
      res.json({ success: true, scholarships: list.map((s) => withWindow(s, "typicalWindow")) });
    });
    router.get("/scholarships/match/:profileId", requireAuth, async (req, res) => {
      const profile = await loadOwnedProfile(req, res, req.params.profileId);
      if (!profile) return;
      const [scholarships, top] = await Promise.all([Scholarship.find({ active: true }).lean(), topCareersFor(profile, 5)]);
      const sectors = [...new Set(top.map((r) => r.career.sector))];
      const matches = matchAll(scholarships, profile, sectors).map((m) => ({
        ...m,
        scholarship: withWindow(m.scholarship, "typicalWindow")
      }));
      res.json({
        success: true,
        summary: {
          eligible: matches.filter((m) => m.status === "eligible").length,
          maybe: matches.filter((m) => m.status === "maybe").length,
          notEligible: matches.filter((m) => m.status === "not_eligible").length
        },
        matches
      });
    });
    router.get("/institutions", async (req, res) => {
      const all = await Institution.find({ active: true }).lean();
      const list = findInstitutions(all, {
        q: str(req.query.q),
        province: str(req.query.province),
        type: str(req.query.type),
        sector: str(req.query.sector),
        maxFee: req.query.maxFee ? Number(req.query.maxFee) : void 0,
        district: str(req.query.district),
        womenFriendly: req.query.womenFriendly === "true"
      });
      res.json({ success: true, institutions: list.map((i) => withWindow(i, "admissionWindow")) });
    });
    router.get("/entry-tests", async (req, res) => {
      const tests = await EntryTest.find({ active: true }).sort({ name: 1 }).lean();
      res.json({ success: true, tests: tests.map((t) => withWindow(t, "testWindow")) });
    });
    router.get("/calendar", async (req, res) => {
      const [institutions, scholarships, entryTests] = await Promise.all([
        Institution.find({ active: true }).lean(),
        Scholarship.find({ active: true }).lean(),
        EntryTest.find({ active: true }).lean()
      ]);
      const events = buildCalendar({ institutions, scholarships, entryTests }, { province: str(req.query.province) });
      res.json({ success: true, events });
    });
    router.get("/districts", (req, res) => {
      res.json({ success: true, districts: Object.keys(DISTRICTS).sort() });
    });
    module2.exports = router;
  }
});

// models/roadmap.js
var require_roadmap = __commonJS({
  "models/roadmap.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var linkSchema = new mongoose.Schema({ label: String, url: String }, { _id: false });
    var stepSchema = new mongoose.Schema({
      key: { type: String, required: true },
      phase: String,
      // e.g. "Now", "This year", "Next 1-2 years", "Career start"
      title: String,
      detail: String,
      links: [linkSchema],
      milestone: { type: Boolean, default: false },
      done: { type: Boolean, default: false },
      doneAt: Date
    });
    var roadmapSchema = new mongoose.Schema(
      {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        profile: { type: mongoose.Schema.Types.ObjectId, ref: "StudentProfile", required: true, index: true },
        careerSlug: { type: String, required: true },
        careerTitle: String,
        careerIcon: String,
        steps: [stepSchema]
      },
      { timestamps: true }
    );
    roadmapSchema.index({ profile: 1, careerSlug: 1 }, { unique: true });
    roadmapSchema.virtual("progress").get(function progress() {
      if (!this.steps.length) return 0;
      return Math.round(this.steps.filter((s) => s.done).length / this.steps.length * 100);
    });
    roadmapSchema.set("toJSON", { virtuals: true });
    module2.exports = mongoose.model("Roadmap", roadmapSchema);
  }
});

// services/roadmapGenerator.js
var require_roadmapGenerator = __commonJS({
  "services/roadmapGenerator.js"(exports2, module2) {
    var yt = (q) => ({ label: `YouTube: ${q}`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` });
    var SKILL_RESOURCES = {
      technical: [
        { label: "DigiSkills.pk (free courses)", url: "https://digiskills.pk/" },
        { label: "freeCodeCamp", url: "https://www.freecodecamp.org/" },
        { label: "Microsoft Learn", url: "https://learn.microsoft.com/" }
      ],
      agricultural: [
        { label: "FAO eLearning Academy", url: "https://elearning.fao.org/" },
        yt("modern farming techniques Urdu")
      ],
      vocational: [
        { label: "NAVTTC free courses", url: "https://navttc.gov.pk/" },
        yt("skill training Urdu")
      ],
      soft: [
        { label: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish" },
        { label: "Coursera (free audit)", url: "https://www.coursera.org/" }
      ]
    };
    var SKILL_TITLES = {
      technical: "Build computer and digital skills",
      agricultural: "Learn modern farming / livestock practices",
      vocational: "Practise the hands-on trade",
      soft: "Improve English and communication"
    };
    var ENTRY_TEST_HINTS = [
      { match: /mdcat/i, slug: "mdcat", name: "MDCAT" },
      { match: /ecat|entry test|pre-engineering/i, slug: "ecat", name: "engineering entry test" }
    ];
    var LEVEL_WORDS = {
      Matric: /\bmatric|middle\b/i,
      Intermediate: /intermediate|\bfsc\b|\bics\b|i\.com|\bfa\b|\bfa \(|any group/i,
      "DAE Diploma": /\bdae\b|diploma/i,
      Undergraduate: /\bbs\b|\bbe\b|\bbsc\b|bachelor|degree|mbbs|dvm|pharm-d/i
    };
    function entries(m) {
      if (!m) return [];
      return m instanceof Map ? [...m.entries()] : Object.entries(m);
    }
    function slugify(s) {
      return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    }
    function generateRoadmap(career, profile = {}, { scholarships = [] } = {}) {
      const steps = [];
      const add = (phase, key, title, detail, links = [], milestone = false) => steps.push({ phase, key, title, detail, links, milestone });
      add(
        "Now",
        "talk-family",
        "Share your goal with your family",
        `Tell your parents or guardian that you want to become a ${career.title}. Show them this plan and the salary and demand information.`
      );
      const topSkills = entries(career.skills).filter(([, w]) => w >= 0.5).sort((a, b) => b[1] - a[1]).slice(0, 2);
      for (const [skill] of topSkills) {
        add(
          "Now",
          `skill-${skill}`,
          SKILL_TITLES[skill] || "Build a key skill",
          "Spend 30 minutes a day on a free course. Even a smartphone is enough.",
          SKILL_RESOURCES[skill] || []
        );
      }
      for (const subject of (career.subjects || []).slice(0, 2)) {
        add(
          "Now",
          `subject-${slugify(subject)}`,
          `Strengthen ${subject}`,
          `${subject} is important for this career. Revise your textbook and watch free lessons.`,
          [{ label: "Khan Academy", url: "https://www.khanacademy.org/" }, yt(`${subject} lecture Urdu`)]
        );
      }
      if (profile.constraints?.needsToEarnSoon && career.pathwayType === "academic" && (career.yearsToEnter || 0) >= 3) {
        add(
          "Now",
          "earn-while-study",
          "Earn while you study",
          "Your path is long. A free short course (e.g. computer, solar or tailoring from NAVTTC/TEVTA) can help you earn part-time.",
          [{ label: "NAVTTC", url: "https://navttc.gov.pk/" }, { label: "DigiSkills.pk", url: "https://digiskills.pk/" }]
        );
      }
      const path = career.pathway || [];
      path.slice(0, -1).forEach((stage, i) => {
        const isCurrent = Boolean(LEVEL_WORDS[profile.educationLevel]?.test(stage));
        const test = ENTRY_TEST_HINTS.find((t) => t.match.test(stage));
        const links = test ? [{ label: `About ${test.name}`, url: `app:entry-test:${test.slug}` }] : [];
        add(
          "Education",
          `path-${i}-${slugify(stage)}`,
          isCurrent ? `${stage} (your current stage)` : stage,
          test ? `Prepare early for the ${test.name}. Practise MCQs every day.` : `Complete this stage with good marks - merit matters for the next step.`,
          links,
          true
        );
      });
      add(
        "Education",
        "find-institutes",
        "Shortlist 3-5 institutes",
        "Use the Admissions finder to compare distance, fee and hostel. Note their admission months in your calendar.",
        [{ label: "Open Admissions finder", url: "app:universities" }]
      );
      add(
        "Education",
        "documents",
        "Prepare your documents",
        "Keep CNIC/B-Form, domicile, PRC, mark sheets and photos ready. Domicile can take weeks - start early."
      );
      add(
        "Money",
        "scholarships",
        scholarships.length ? `Apply for scholarships (${scholarships.slice(0, 3).join(", ")})` : "Apply for scholarships",
        "Apply every year you are eligible. Most need-based awards go through the university's Financial Aid Office.",
        [{ label: "Open Scholarships", url: "app:scholarships" }]
      );
      add(
        "Career start",
        "cv",
        "Make your CV and a small portfolio",
        "Add your education, skills and projects. Keep certificates of every course you finish.",
        [{ label: "Open CV Builder", url: "app:cv" }]
      );
      add(
        "Career start",
        "first-job",
        "Find an internship or first job",
        "Look for internships, apprenticeships and entry-level jobs. Ask teachers and relatives for references.",
        [{ label: "Rozee.pk", url: "https://www.rozee.pk/" }, { label: "LinkedIn Jobs", url: "https://www.linkedin.com/jobs/" }]
      );
      add("Career start", "goal", `Become a ${career.title}`, path[path.length - 1] || career.title, [], true);
      return steps;
    }
    module2.exports = { generateRoadmap };
  }
});

// routes/roadmapRoutes.js
var require_roadmapRoutes = __commonJS({
  "routes/roadmapRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var mongoose = require("mongoose");
    var Roadmap = require_roadmap();
    var Career = require_career();
    var Scholarship = require_scholarship();
    var { requireAuth } = require_auth();
    var { generateRoadmap } = require_roadmapGenerator();
    var { matchAll } = require_eligibility();
    var { loadOwnedProfile } = require_helpers();
    var router = express2.Router();
    router.use(requireAuth);
    async function loadOwnedRoadmap(req, res) {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ success: false, message: "Roadmap not found." });
        return null;
      }
      const roadmap = await Roadmap.findOne({ _id: req.params.id, owner: req.user._id });
      if (!roadmap) res.status(404).json({ success: false, message: "Roadmap not found." });
      return roadmap;
    }
    router.get("/", async (req, res) => {
      const profile = await loadOwnedProfile(req, res, req.query.profileId);
      if (!profile) return;
      const roadmaps = await Roadmap.find({ profile: profile._id }).sort({ updatedAt: -1 });
      res.json({ success: true, roadmaps });
    });
    router.post("/", async (req, res) => {
      const profile = await loadOwnedProfile(req, res, req.body?.profileId);
      if (!profile) return;
      const career = await Career.findOne({ slug: String(req.body?.careerSlug || ""), active: true }).lean();
      if (!career) return res.status(404).json({ success: false, message: "Career not found." });
      const existing = await Roadmap.findOne({ profile: profile._id, careerSlug: career.slug });
      if (existing) return res.json({ success: true, roadmap: existing, existing: true });
      const scholarships = await Scholarship.find({ active: true }).lean();
      const usable = matchAll(scholarships, profile, [career.sector]).filter((m) => m.status !== "not_eligible").map((m) => m.scholarship.name);
      const roadmap = await Roadmap.create({
        owner: req.user._id,
        profile: profile._id,
        careerSlug: career.slug,
        careerTitle: career.title,
        careerIcon: career.icon,
        steps: generateRoadmap(career, profile, { scholarships: usable })
      });
      res.status(201).json({ success: true, roadmap });
    });
    router.patch("/:id/steps/:key", async (req, res) => {
      const roadmap = await loadOwnedRoadmap(req, res);
      if (!roadmap) return;
      const step = roadmap.steps.find((s) => s.key === req.params.key);
      if (!step) return res.status(404).json({ success: false, message: "Step not found." });
      step.done = Boolean(req.body?.done);
      step.doneAt = step.done ? /* @__PURE__ */ new Date() : void 0;
      await roadmap.save();
      res.json({ success: true, roadmap });
    });
    router.delete("/:id", async (req, res) => {
      const roadmap = await loadOwnedRoadmap(req, res);
      if (!roadmap) return;
      await roadmap.deleteOne();
      res.json({ success: true });
    });
    module2.exports = router;
  }
});

// models/reminder.js
var require_reminder = __commonJS({
  "models/reminder.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var reminderSchema = new mongoose.Schema(
      {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        profile: { type: mongoose.Schema.Types.ObjectId, ref: "StudentProfile", default: null },
        eventKey: { type: String, required: true },
        // e.g. "scholarship:hec-need-based"
        title: String,
        remindAt: { type: Date, required: true },
        channel: { type: String, enum: ["app", "sms", "whatsapp"], default: "app" },
        sent: { type: Boolean, default: false }
      },
      { timestamps: true }
    );
    reminderSchema.index({ owner: 1, eventKey: 1 }, { unique: true });
    module2.exports = mongoose.model("Reminder", reminderSchema);
  }
});

// routes/reminderRoutes.js
var require_reminderRoutes = __commonJS({
  "routes/reminderRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var Reminder = require_reminder();
    var { requireAuth } = require_auth();
    var router = express2.Router();
    router.use(requireAuth);
    router.get("/", async (req, res) => {
      const reminders = await Reminder.find({ owner: req.user._id }).sort({ remindAt: 1 }).lean();
      res.json({ success: true, reminders });
    });
    router.post("/", async (req, res) => {
      const { eventKey, title, remindAt, profileId } = req.body || {};
      const when = new Date(remindAt);
      if (!eventKey || Number.isNaN(when.getTime())) {
        return res.status(400).json({ success: false, message: "eventKey and a valid remindAt date are required." });
      }
      const reminder = await Reminder.findOneAndUpdate(
        { owner: req.user._id, eventKey: String(eventKey).slice(0, 120) },
        { $set: { title: String(title || "").slice(0, 160), remindAt: when, profile: profileId || null, sent: false } },
        { upsert: true, new: true, runValidators: true }
      );
      res.status(201).json({ success: true, reminder });
    });
    router.delete("/:eventKey", async (req, res) => {
      await Reminder.deleteOne({ owner: req.user._id, eventKey: String(req.params.eventKey) });
      res.json({ success: true });
    });
    module2.exports = router;
  }
});

// models/chat.js
var require_chat = __commonJS({
  "models/chat.js"(exports2, module2) {
    var mongoose = require("mongoose");
    var chatMessageSchema = new mongoose.Schema(
      {
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
        language: String,
        sources: [{ _id: false, kind: String, slug: String, title: String }],
        escalated: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
      },
      { _id: true }
    );
    var chatSessionSchema = new mongoose.Schema(
      {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        profile: { type: mongoose.Schema.Types.ObjectId, ref: "StudentProfile", default: null },
        title: String,
        messages: [chatMessageSchema]
      },
      { timestamps: true }
    );
    var escalationSchema = new mongoose.Schema(
      {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        profile: { type: mongoose.Schema.Types.ObjectId, ref: "StudentProfile", default: null },
        session: { type: mongoose.Schema.Types.ObjectId, ref: "ChatSession" },
        question: String,
        reason: String,
        category: { type: String, enum: ["low_confidence", "sensitive", "student_request"], default: "low_confidence" },
        status: { type: String, enum: ["open", "assigned", "resolved"], default: "open", index: true }
      },
      { timestamps: true }
    );
    module2.exports = {
      ChatSession: mongoose.model("ChatSession", chatSessionSchema),
      Escalation: mongoose.model("Escalation", escalationSchema)
    };
  }
});

// routes/chatRoutes.js
var require_chatRoutes = __commonJS({
  "routes/chatRoutes.js"(exports2, module2) {
    var express2 = require("express");
    var mongoose = require("mongoose");
    var { ChatSession, Escalation } = require_chat();
    var { requireAuth } = require_auth();
    var rateLimit = require_rateLimit();
    var counselor2 = require_counselorAI();
    var { loadOwnedProfile, topCareersFor } = require_helpers();
    var router = express2.Router();
    router.use(requireAuth);
    var chatLimiter = rateLimit({
      windowMs: 10 * 60 * 1e3,
      max: 30,
      key: (req) => String(req.user._id),
      message: "You are sending messages too fast. Please wait a few minutes."
    });
    var MAX_QUESTION = 1500;
    async function loadOwnedSession(req, res, id) {
      if (!mongoose.isValidObjectId(id)) {
        res.status(404).json({ success: false, message: "Chat not found." });
        return null;
      }
      const session = await ChatSession.findOne({ _id: id, owner: req.user._id });
      if (!session) res.status(404).json({ success: false, message: "Chat not found." });
      return session;
    }
    router.get("/status", (req, res) => {
      res.json({ success: true, aiEnabled: counselor2.isConfigured() });
    });
    router.get("/sessions", async (req, res) => {
      const sessions = await ChatSession.find({ owner: req.user._id }).sort({ updatedAt: -1 }).limit(30).select("title profile updatedAt").lean();
      res.json({ success: true, sessions });
    });
    router.get("/sessions/:id", async (req, res) => {
      const session = await loadOwnedSession(req, res, req.params.id);
      if (session) res.json({ success: true, session });
    });
    router.delete("/sessions/:id", async (req, res) => {
      const session = await loadOwnedSession(req, res, req.params.id);
      if (!session) return;
      await session.deleteOne();
      res.json({ success: true });
    });
    router.post("/", chatLimiter, async (req, res) => {
      const question = String(req.body?.message || "").trim().slice(0, MAX_QUESTION);
      if (!question) return res.status(400).json({ success: false, message: "Please type a question." });
      let profile = null;
      if (req.body?.profileId) {
        profile = await loadOwnedProfile(req, res, req.body.profileId);
        if (!profile) return;
      }
      let session;
      if (req.body?.sessionId) {
        session = await loadOwnedSession(req, res, req.body.sessionId);
        if (!session) return;
      } else {
        session = new ChatSession({ owner: req.user._id, profile: profile?._id || null, title: question.slice(0, 60), messages: [] });
      }
      const history = session.messages.map((m) => ({ role: m.role, content: m.content }));
      const top = await topCareersFor(profile, 5);
      const result = await counselor2.answer({
        history,
        question,
        profile,
        topCareers: top.map((r) => r.career.title)
      });
      session.messages.push({ role: "user", content: question });
      session.messages.push({
        role: "assistant",
        content: result.reply,
        language: result.language,
        sources: result.sources,
        escalated: result.escalate
      });
      await session.save();
      if (result.escalate) {
        await Escalation.create({
          owner: req.user._id,
          profile: profile?._id || null,
          session: session._id,
          question,
          reason: result.escalation_reason || "Student asked for help",
          category: result.escalation_category === "none" ? "student_request" : result.escalation_category
        });
      }
      res.json({
        success: true,
        sessionId: session._id,
        message: session.messages[session.messages.length - 1],
        confidence: result.confidence,
        ai: result.ai
      });
    });
    router.post("/escalate", async (req, res) => {
      const session = req.body?.sessionId ? await loadOwnedSession(req, res, req.body.sessionId) : null;
      if (req.body?.sessionId && !session) return;
      await Escalation.create({
        owner: req.user._id,
        profile: session?.profile || null,
        session: session?._id,
        question: String(req.body?.note || session?.messages?.findLast?.((m) => m.role === "user")?.content || "").slice(0, 1500),
        reason: "Student asked to talk to a counselor",
        category: "student_request"
      });
      res.status(201).json({ success: true, message: "A counselor will contact you. You can keep using the app meanwhile." });
    });
    module2.exports = router;
  }
});

// server.js
var express = require("express");
var cors = require("cors");
require("dotenv").config();
var { connectDB } = require_db();
var { seedAll } = require_seed();
var counselor = require_counselorAI();
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = require("crypto").randomBytes(48).toString("hex");
  console.warn("JWT_SECRET not set - using a random secret for this run (logins reset on restart)");
}
var app = express();
var allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "http://localhost:8081",
  // React Native app (pakcareer_rn) opened in a browser with `npm run web`
  "http://localhost",
  "https://localhost",
  "capacitor://localhost",
  ...process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim()) : []
];
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    }
  })
);
app.use(express.json({ limit: "200kb" }));
app.get("/", (req, res) => {
  res.json({ success: true, message: "Welcome to PakCareer AI Backend!" });
});
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "PakCareer API is running successfully" });
});
app.use("/api/auth", require_authRoutes());
app.use("/api/profiles", require_profileRoutes());
app.use("/api/assessment", require_assessmentRoutes());
app.use("/api/careers", require_careerRoutes());
app.use("/api", require_discoveryRoutes());
app.use("/api/roadmaps", require_roadmapRoutes());
app.use("/api/reminders", require_reminderRoutes());
app.use("/api/chat", require_chatRoutes());
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: Object.values(err.errors).map((e) => e.message).join(" ") });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
});
var PORT = process.env.PORT || 5e3;
async function start() {
  await connectDB();
  const seeded = await seedAll();
  for (const [name, r] of Object.entries(seeded)) if (r.created) console.log(`Seeded ${r.created} ${name}`);
  console.log(counselor.isConfigured() ? "AI counselor: Claude API enabled" : "AI counselor: ANTHROPIC_API_KEY not set - chatbot will answer from the knowledge base only");
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PakCareer Backend running on port ${PORT}`);
  });
}
start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
