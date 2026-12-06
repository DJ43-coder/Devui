/* Temporary mock data - replacement with DB/API required later */
window.MOCK = {
  roles: ["Administrator","Returns Coordinator","Dismantling Technician","QA Technician","Senior Manager","Marketplace Manager","Shipment Coordinator","Inventory Manager"],
  departments: ["Returns","Dismantling","Quality Assurance","Inventory","Marketplace","Logistics","Administration"],
  locations: ["Pune","Mumbai","Bengaluru","Delhi","Chennai"],
  lifecycle: ["Returns","Dismantling","QA","Classification","Marketplace","Orders","Shipment"],
  workflows: 28, alerts: 7, health: 98, inspectionPackages: 5,
  seedUsers: [
    ["John","Smith","Administrator","Administration","Pune","Active","Activated"],
    ["Priya","Nair","Returns Coordinator","Returns","Mumbai","Active","Activated"],
    ["Rahul","Verma","Dismantling Technician","Dismantling","Pune","Active","Activated"],
    ["Sneha","Kulkarni","QA Technician","Quality Assurance","Pune","Active","Activated"],
    ["Amit","Shah","Senior Manager","Administration","Delhi","Active","Activated"],
    ["Neha","Iyer","Marketplace Manager","Marketplace","Bengaluru","Inactive","Activated"],
    ["Karan","Mehta","Shipment Coordinator","Logistics","Mumbai","Active","Pending"],
    ["Divya","Rao","Inventory Manager","Inventory","Chennai","Active","Activated"],
    ["Vikram","Singh","Dismantling Technician","Dismantling","","Active","Pending"],
    ["Anita","Joshi","QA Technician","Quality Assurance","Pune","Inactive","Expired"],
    ["Rohit","Patil","Returns Coordinator","Returns","","Active","Failed"],
    ["Meera","Desai","Administrator","Administration","Delhi","Active","Activated"],
    ["Sanjay","Gupta","Shipment Coordinator","Logistics","","Active","Pending"]
  ]
};