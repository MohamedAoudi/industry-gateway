import { Microscope, GraduationCap, FlaskConical, Workflow, FileBadge, UsersRound, HandCoins, Factory, Newspaper } from "lucide-react";

export const databaseCategories = [
  {
    key: "research-innovation-ai",
    labelKey: "submenu.database.research_innovation_ai_centers",
    descriptionKey: "database_pages.descriptions.research",
    endpoints: [
      "/research-database?category=research-innovation-ai&per_page=100",
      "/scientificResearchInnovationCenters?per_page=100",
      "/centersExcellenceArtificialIntelligence?per_page=100",
    ],
    icon: Microscope,
  },
  {
    key: "universities",
    labelKey: "submenu.database.universities_academic_scientific_institutions",
    descriptionKey: "database_pages.descriptions.universities",
    endpoints: [
      "/research-database?category=universities&per_page=100",
      "/ministriesHigherEducationScientificResearch?per_page=100",
    ],
    icon: GraduationCap,
  },
  {
    key: "incubators-technology-labs",
    labelKey: "submenu.database.incubators_technology_poles_laboratories",
    descriptionKey: "database_pages.descriptions.incubators",
    endpoints: ["/research-database?category=incubators-technology-labs&per_page=100"],
    icon: FlaskConical,
  },
  {
    key: "programs-initiatives-strategies",
    labelKey: "submenu.database.programs_initiatives_strategies",
    descriptionKey: "database_pages.descriptions.programs",
    endpoints: ["/research-database?category=programs-initiatives-strategies&per_page=100"],
    icon: Workflow,
  },
  {
    key: "industrial-property-patents",
    labelKey: "submenu.database.industrial_property_patent_offices",
    descriptionKey: "database_pages.descriptions.patents",
    endpoints: [
      "/research-database?category=industrial-property-patents&per_page=100",
      "/industrialPropertyPatentOffices?per_page=100",
    ],
    icon: FileBadge,
  },
  {
    key: "experts-specialists",
    labelKey: "submenu.database.experts_specialists_database",
    descriptionKey: "database_pages.descriptions.experts",
    endpoints: [
      "/research-database?category=experts-specialists&per_page=100",
      "/researchers",
    ],
    icon: UsersRound,
  },
  {
    key: "supporting-bodies",
    labelKey: "submenu.database.supporting_bodies_scientific_research",
    descriptionKey: "database_pages.descriptions.supporting_bodies",
    endpoints: [
      "/research-database?category=supporting-bodies&per_page=100",
      "/supportingBodiesScientificResearch?per_page=100",
    ],
    icon: HandCoins,
  },
  {
    key: "industrial-institutions",
    labelKey: "submenu.database.industrial_institutions",
    descriptionKey: "database_pages.descriptions.industrial_institutions",
    endpoints: [
      "/industrial-institutions",
    ],
    icon: Factory,
  },
  {
    key: "news",
    labelKey: "submenu.media_center.news",
    descriptionKey: "latest_news.subtitle",
    endpoints: ["/media-items?category=news"],
    icon: Newspaper,
  },
];

