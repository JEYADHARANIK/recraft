import { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, Lightbulb, ArrowRight, RefreshCw, CheckCircle } from 'lucide-react';
import { User, Project } from '../types';
import { storageService } from '../lib/storage';

interface AIResponsesProps {
  user: User;
}

interface AIMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface AISuggestion {
  id: string;
  title: string;
  description: string;
  materials: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedTime: string;
  tips: string[];
  finalProductImage: string;
  steps: string[];
  tools: string[];
}


const WASTE_MATERIALS = [
  // Plastic Materials
  { name: 'plastic bottles', emoji: '♻️', category: 'plastic', keywords: ['bottle', 'plastic', 'water', 'soda'] },
  { name: 'plastic containers', emoji: '📦', category: 'plastic', keywords: ['container', 'plastic', 'food', 'storage'] },
  { name: 'plastic bags', emoji: '🛍️', category: 'plastic', keywords: ['bag', 'plastic', 'shopping', 'grocery'] },
  { name: 'plastic cups', emoji: '🥤', category: 'plastic', keywords: ['cup', 'plastic', 'drink', 'disposable'] },
  { name: 'plastic lids', emoji: '🔒', category: 'plastic', keywords: ['lid', 'cap', 'plastic', 'cover'] },
  { name: 'plastic pipes', emoji: '🔧', category: 'plastic', keywords: ['pipe', 'plastic', 'tube', 'pvc'] },
  
  // Wood Materials
  { name: 'wooden pallets', emoji: '🪵', category: 'wood', keywords: ['pallet', 'wood', 'wooden', 'shipping'] },
  { name: 'wooden planks', emoji: '🪵', category: 'wood', keywords: ['plank', 'wood', 'board', 'lumber'] },
  { name: 'wooden crates', emoji: '📦', category: 'wood', keywords: ['crate', 'wood', 'box', 'shipping'] },
  { name: 'wooden branches', emoji: '🌿', category: 'wood', keywords: ['branch', 'wood', 'tree', 'stick'] },
  { name: 'wooden furniture', emoji: '🪑', category: 'wood', keywords: ['furniture', 'wood', 'chair', 'table'] },
  { name: 'wooden boards', emoji: '🪵', category: 'wood', keywords: ['board', 'wood', 'plank', 'timber'] },
  
  // Metal Materials
  { name: 'metal cans', emoji: '🥫', category: 'metal', keywords: ['can', 'metal', 'tin', 'aluminum'] },
  { name: 'metal wires', emoji: '🔌', category: 'metal', keywords: ['wire', 'metal', 'copper', 'cable'] },
  { name: 'metal pipes', emoji: '🔧', category: 'metal', keywords: ['pipe', 'metal', 'steel', 'iron'] },
  { name: 'metal sheets', emoji: '📄', category: 'metal', keywords: ['sheet', 'metal', 'steel', 'aluminum'] },
  { name: 'metal screws', emoji: '🔩', category: 'metal', keywords: ['screw', 'metal', 'bolt', 'hardware'] },
  { name: 'metal chains', emoji: '⛓️', category: 'metal', keywords: ['chain', 'metal', 'link', 'steel'] },
  
  // Glass Materials
  { name: 'glass bottles', emoji: '🍷', category: 'glass', keywords: ['bottle', 'glass', 'wine', 'beer'] },
  { name: 'glass jars', emoji: '🪟', category: 'glass', keywords: ['jar', 'glass', 'mason', 'preserve'] },
  { name: 'glass windows', emoji: '🪟', category: 'glass', keywords: ['window', 'glass', 'pane', 'frame'] },
  { name: 'glass vases', emoji: '🏺', category: 'glass', keywords: ['vase', 'glass', 'decorative', 'flower'] },
  { name: 'glass containers', emoji: '🫙', category: 'glass', keywords: ['container', 'glass', 'storage', 'jar'] },
  
  // Electronic Waste
  { name: 'old phones', emoji: '📱', category: 'e-waste', keywords: ['phone', 'mobile', 'smartphone', 'cell'] },
  { name: 'computer parts', emoji: '💻', category: 'e-waste', keywords: ['computer', 'pc', 'laptop', 'desktop'] },
  { name: 'circuit boards', emoji: '🔌', category: 'e-waste', keywords: ['circuit', 'board', 'pcb', 'electronic'] },
  { name: 'wires cables', emoji: '🔌', category: 'e-waste', keywords: ['wire', 'cable', 'cord', 'electrical'] },
  { name: 'batteries', emoji: '🔋', category: 'e-waste', keywords: ['battery', 'power', 'cell', 'energy'] },
  { name: 'electronic components', emoji: '⚡', category: 'e-waste', keywords: ['component', 'electronic', 'chip', 'resistor'] },
  
  // Cardboard Materials
  { name: 'cardboard boxes', emoji: '📦', category: 'cardboard', keywords: ['box', 'cardboard', 'shipping', 'packaging'] },
  { name: 'cardboard tubes', emoji: '🧻', category: 'cardboard', keywords: ['tube', 'cardboard', 'roll', 'paper'] },
  { name: 'newspapers', emoji: '📰', category: 'cardboard', keywords: ['newspaper', 'paper', 'news', 'print'] },
  { name: 'cardboard sheets', emoji: '📄', category: 'cardboard', keywords: ['sheet', 'cardboard', 'paper', 'board'] },
  
  // Fabric Materials
  { name: 'old clothes', emoji: '👕', category: 'fabric', keywords: ['clothes', 'fabric', 'textile', 'garment'] },
  { name: 'fabric scraps', emoji: '🧵', category: 'fabric', keywords: ['fabric', 'scrap', 'textile', 'cloth'] },
  { name: 'old curtains', emoji: '🪟', category: 'fabric', keywords: ['curtain', 'fabric', 'drape', 'window'] },
  { name: 'old towels', emoji: '🛁', category: 'fabric', keywords: ['towel', 'fabric', 'bath', 'textile'] },
  
  // Rubber Materials
  { name: 'old tires', emoji: '🛞', category: 'rubber', keywords: ['tire', 'rubber', 'wheel', 'automotive'] },
  { name: 'rubber tubes', emoji: '🔧', category: 'rubber', keywords: ['tube', 'rubber', 'hose', 'pipe'] },
  { name: 'rubber mats', emoji: '🏠', category: 'rubber', keywords: ['mat', 'rubber', 'floor', 'grip'] },
  
  // Paper Materials
  { name: 'newspapers', emoji: '📰', category: 'paper', keywords: ['newspaper', 'paper', 'news', 'print'] },
  { name: 'magazines', emoji: '📖', category: 'paper', keywords: ['magazine', 'paper', 'book', 'reading'] },
  { name: 'cardboard', emoji: '📦', category: 'paper', keywords: ['cardboard', 'box', 'shipping', 'packaging'] },
  { name: 'paper bags', emoji: '🛍️', category: 'paper', keywords: ['bag', 'paper', 'shopping', 'grocery'] },
  { name: 'wrapping paper', emoji: '🎁', category: 'paper', keywords: ['wrapping', 'paper', 'gift', 'decorative'] },
  { name: 'paper tubes', emoji: '🧻', category: 'paper', keywords: ['tube', 'paper', 'roll', 'cardboard'] },
  { name: 'paper plates', emoji: '🍽️', category: 'paper', keywords: ['plate', 'paper', 'disposable', 'food'] },
  { name: 'paper cups', emoji: '☕', category: 'paper', keywords: ['cup', 'paper', 'drink', 'disposable'] },
  { name: 'paper towels', emoji: '🧻', category: 'paper', keywords: ['towel', 'paper', 'cleaning', 'absorbent'] },
  { name: 'paper sheets', emoji: '📄', category: 'paper', keywords: ['sheet', 'paper', 'white', 'printing'] },
];

// Helper function to add finalProductImage to suggestions that don't have it
const addImageToSuggestion = (suggestion: any): AISuggestion => {
  if (!suggestion.finalProductImage) {
    // Use a default image based on category or material
    const defaultImage = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop&auto=format';
    return { ...suggestion, finalProductImage: defaultImage };
  }
  return suggestion;
};

const SUGGESTION_TEMPLATES = {
  plastic: [
    {
      title: 'Plastic Bottle Garden Planter',
      description: 'Transform plastic bottles into beautiful hanging planters for your garden or balcony. This eco-friendly project helps reduce plastic waste while creating functional planters perfect for herbs, flowers, or small vegetables. The hanging design saves space and adds vertical interest to your garden, while the clear plastic allows you to monitor root growth and soil moisture levels.',
      materials: ['plastic bottles', 'scissors', 'rope', 'soil', 'plants'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Cut bottles in half', 'Add drainage holes', 'Decorate with paint', 'Use for herbs or flowers'],
      finalProductImage: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop&auto=format',
      steps: [
        'Clean and dry the plastic bottles thoroughly',
        'Cut the bottle in half using scissors or a craft knife',
        'Make small drainage holes in the bottom half',
        'Add a layer of small stones for drainage',
        'Fill with potting soil',
        'Plant your herbs or flowers',
        'Attach rope or wire for hanging',
        'Decorate with paint or markers if desired'
      ],
      tools: ['Scissors', 'Craft knife', 'Drill (for holes)', 'Paint brushes', 'Rope or wire']
    },
    {
      title: 'Plastic Bottle Bird Feeder',
      description: 'Create a sustainable bird feeder to attract wildlife to your garden. This simple yet effective design provides a consistent food source for local birds while repurposing plastic waste. The feeder is weather-resistant and easy to refill, making it perfect for bird enthusiasts who want to support local wildlife and reduce their environmental footprint.',
      materials: ['plastic bottles', 'wooden spoons', 'string', 'bird seed'],
      difficulty: 'Easy' as const,
      estimatedTime: '20 minutes',
      tips: ['Cut feeding holes', 'Insert wooden spoons', 'Hang securely', 'Refill regularly'],
      finalProductImage: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=400&h=300&fit=crop&auto=format',
      steps: [
        'Clean the plastic bottle and remove labels',
        'Cut two small holes opposite each other near the bottom',
        'Insert wooden spoons through the holes to create perches',
        'Make small holes above the spoons for seed to fall through',
        'Tie string around the bottle neck for hanging',
        'Fill with bird seed',
        'Hang in a safe location away from predators'
      ],
      tools: ['Scissors', 'Craft knife', 'String', 'Wooden spoons', 'Bird seed']
    },
    {
      title: 'Plastic Bottle Storage Organizer',
      description: 'Create a wall-mounted storage system using plastic bottles for small items. This innovative organizer maximizes vertical space while keeping frequently used items easily accessible. Perfect for workshops, craft rooms, or garages, it helps organize tools, craft supplies, or small hardware while adding a unique decorative element to your space.',
      materials: ['plastic bottles', 'wooden board', 'screws', 'paint', 'hooks'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Cut bottles in half', 'Sand edges smooth', 'Paint for aesthetics', 'Mount securely'],
      finalProductImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
      steps: [
        'Cut plastic bottles in half using a craft knife',
        'Sand the cut edges to make them smooth',
        'Paint the bottles in your desired colors',
        'Drill holes in a wooden board for mounting',
        'Screw the bottle halves to the board',
        'Add hooks for hanging small items',
        'Mount the organizer on your wall'
      ],
      tools: ['Craft knife', 'Sandpaper', 'Paint', 'Drill', 'Screws', 'Wooden board']
    },
    {
      title: 'Plastic Bottle Chandelier',
      description: 'Create a unique lighting fixture using plastic bottles and LED lights. This artistic project transforms waste into a stunning centerpiece that adds ambient lighting to any room. The translucent plastic diffuses light beautifully, creating a soft, warm glow while showcasing your creativity and environmental consciousness.',
      materials: ['plastic bottles', 'LED lights', 'wire', 'drill', 'paint'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Cut bottles creatively', 'Use LED for safety', 'Plan the design', 'Test lighting'],
      finalProductImage: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=400&h=300&fit=crop&auto=format',
      steps: [
        'Cut plastic bottles into various shapes and sizes',
        'Drill holes for LED light insertion',
        'Paint the bottles in translucent colors',
        'Wire the LED lights through the bottles',
        'Create a hanging frame from wire',
        'Attach all bottles to the frame',
        'Test the lighting and make adjustments'
      ],
      tools: ['Craft knife', 'Drill', 'LED lights', 'Wire', 'Paint', 'Pliers']
    },
    {
      title: 'Plastic Bottle Greenhouse',
      description: 'Build a small greenhouse using plastic bottles for seed starting. This innovative project creates a cost-effective growing environment that traps heat and moisture, perfect for starting seeds or growing small plants. The transparent bottles allow sunlight to penetrate while protecting plants from harsh weather conditions.',
      materials: ['plastic bottles', 'wooden frame', 'screws', 'clear tape', 'soil'],
      difficulty: 'Hard' as const,
      estimatedTime: '6 hours',
      tips: ['Remove bottle caps', 'Cut bottoms off', 'Stack bottles', 'Seal gaps'],
      steps: [
        'Remove caps and cut bottoms off plastic bottles',
        'Build a wooden frame for the greenhouse',
        'Stack bottles to create walls',
        'Use clear tape to seal gaps between bottles',
        'Create a door using more bottles',
        'Add a roof with additional bottles',
        'Test for water tightness'
      ],
      tools: ['Craft knife', 'Wood', 'Screws', 'Clear tape', 'Drill', 'Measuring tape']
    },
    {
      title: 'Plastic Bottle Watering System',
      description: 'Create an automatic watering system for your plants using plastic bottles. This self-watering solution is perfect for busy gardeners or when going on vacation. The system slowly releases water to keep plants hydrated for days, reducing the need for daily watering and ensuring consistent moisture levels.',
      materials: ['plastic bottles', 'cotton string', 'drill', 'scissors', 'water'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Use thick cotton string', 'Drill small holes', 'Test water flow', 'Refill regularly'],
      steps: [
        'Clean plastic bottles thoroughly',
        'Drill small holes in the bottle caps',
        'Cut cotton string into 12-inch pieces',
        'Thread string through the cap holes',
        'Fill bottles with water and screw caps on',
        'Invert bottles near plant roots',
        'Test the water flow rate',
        'Adjust string length for optimal watering'
      ],
      tools: ['Drill', 'Scissors', 'Cotton string', 'Water', 'Measuring tape']
    },
    {
      title: 'Plastic Bottle Vertical Garden',
      description: 'Build a space-saving vertical garden using plastic bottles. This innovative design maximizes growing space in small areas like balconies or patios. The vertical arrangement allows for easy harvesting and creates a beautiful living wall that can grow herbs, lettuce, or small vegetables.',
      materials: ['plastic bottles', 'wooden frame', 'rope', 'soil', 'plants', 'drill'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Space bottles evenly', 'Use strong rope', 'Add drainage holes', 'Start with herbs'],
      steps: [
        'Cut plastic bottles in half horizontally',
        'Drill drainage holes in the bottom halves',
        'Create a wooden frame for mounting',
        'Attach bottles to the frame with rope',
        'Fill with potting soil',
        'Plant herbs or small vegetables',
        'Water regularly and monitor growth',
        'Harvest when ready'
      ],
      tools: ['Craft knife', 'Drill', 'Rope', 'Wooden frame', 'Soil', 'Plants']
    },
    {
      title: 'Plastic Bottle Storage Bins',
      description: 'Transform large plastic bottles into organized storage bins for your workshop or craft room. These custom bins can hold small tools, craft supplies, or office materials. The clear plastic allows you to see contents easily, and the modular design lets you stack and arrange them as needed.',
      materials: ['large plastic bottles', 'scissors', 'duct tape', 'labels', 'markers'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Cut bottles carefully', 'Reinforce edges with tape', 'Label clearly', 'Stack for organization'],
      steps: [
        'Choose large plastic bottles (2-liter or larger)',
        'Cut bottles at desired height using scissors',
        'Reinforce cut edges with duct tape',
        'Create labels for different categories',
        'Organize items by type or use',
        'Stack bins for space efficiency',
        'Add handles if needed for portability'
      ],
      tools: ['Scissors', 'Duct tape', 'Labels', 'Markers', 'Ruler']
    },
    {
      title: 'Plastic Bottle Pet Feeder',
      description: 'Create an automatic pet feeder using plastic bottles to ensure your pets are fed on schedule. This DIY feeder is perfect for cats, small dogs, or birds, providing a consistent food supply when you\'re away. The design prevents overfeeding while ensuring your pets have access to food throughout the day.',
      materials: ['plastic bottles', 'wooden base', 'funnel', 'tape', 'pet food'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Test food flow', 'Secure bottle tightly', 'Monitor pet usage', 'Refill regularly'],
      steps: [
        'Clean and dry plastic bottles thoroughly',
        'Cut a small opening near the bottom of the bottle',
        'Attach a funnel to control food flow',
        'Mount bottle on a stable wooden base',
        'Test the food dispensing mechanism',
        'Adjust opening size for proper flow',
        'Fill with appropriate pet food',
        'Monitor your pet\'s usage and adjust as needed'
      ],
      tools: ['Craft knife', 'Funnel', 'Wooden base', 'Tape', 'Pet food']
    },
    {
      title: 'Plastic Bottle Compost Bin',
      description: 'Build a compact compost bin using plastic bottles for small-scale composting. This project is perfect for apartment dwellers or those with limited space. The design allows for proper aeration and drainage while containing the compost material, helping you create nutrient-rich soil for your plants.',
      materials: ['large plastic bottles', 'drill', 'soil', 'kitchen scraps', 'newspaper'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Drill ventilation holes', 'Layer materials properly', 'Turn regularly', 'Monitor moisture'],
      steps: [
        'Clean large plastic bottles thoroughly',
        'Drill small holes around the bottle for ventilation',
        'Create drainage holes in the bottom',
        'Layer newspaper and soil at the bottom',
        'Add kitchen scraps and organic matter',
        'Cover with more soil and newspaper',
        'Turn the compost regularly',
        'Harvest finished compost after 2-3 months'
      ],
      tools: ['Drill', 'Large plastic bottles', 'Soil', 'Newspaper', 'Kitchen scraps']
    }
  ],
  wood: [
    {
      title: 'Wooden Pallet Coffee Table',
      description: 'Transform wooden pallets into a rustic coffee table for your living room. This project creates a unique centerpiece that combines industrial charm with natural wood beauty. The pallet wood adds character and warmth to any space while providing a sturdy surface for drinks, books, and decorative items.',
      materials: ['wooden pallets', 'sandpaper', 'wood stain', 'screws', 'casters'],
      difficulty: 'Medium' as const,
      estimatedTime: '4 hours',
      tips: ['Sand thoroughly', 'Use quality stain', 'Add casters for mobility', 'Seal the wood'],
      steps: [
        'Disassemble wooden pallets carefully',
        'Sand all wood surfaces until smooth',
        'Apply wood stain in your preferred color',
        'Let stain dry completely',
        'Reassemble pallets into table shape',
        'Secure with screws and wood glue',
        'Add casters to the bottom for mobility',
        'Apply clear sealant for protection'
      ],
      tools: ['Screwdriver', 'Sandpaper', 'Wood stain', 'Brush', 'Drill', 'Casters']
    },
    {
      title: 'Wooden Branch Coat Rack',
      description: 'Create a natural coat rack using found wooden branches. This organic design brings the beauty of nature into your entryway while providing functional storage for coats, hats, and bags. Each branch is unique, creating a one-of-a-kind piece that adds rustic charm to your home.',
      materials: ['wooden branches', 'wooden board', 'hooks', 'screws', 'wood stain'],
      difficulty: 'Easy' as const,
      estimatedTime: '2 hours',
      tips: ['Choose sturdy branches', 'Sand smooth', 'Use strong hooks', 'Mount securely'],
      steps: [
        'Find sturdy wooden branches of various sizes',
        'Sand all branches until smooth',
        'Cut branches to desired lengths',
        'Stain the branches and wooden board',
        'Drill holes in the board for mounting',
        'Attach hooks to the branches',
        'Mount the board to your wall',
        'Test the weight capacity'
      ],
      tools: ['Saw', 'Sandpaper', 'Drill', 'Wood stain', 'Hooks', 'Screws']
    },
    {
      title: 'Wooden Crate Bookshelf',
      description: 'Build a unique bookshelf using wooden crates in different configurations. This modular design allows for endless customization while providing ample storage for books, decorative items, and plants. The natural wood grain and industrial look make it perfect for modern or farmhouse-style interiors.',
      materials: ['wooden crates', 'wood screws', 'wood stain', 'brackets', 'sandpaper'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Plan the layout', 'Use strong screws', 'Stain for aesthetics', 'Secure to wall'],
      steps: [
        'Arrange wooden crates in your desired pattern',
        'Sand all surfaces until smooth',
        'Apply wood stain to all crates',
        'Let stain dry completely',
        'Screw crates together securely',
        'Add L-brackets for extra support',
        'Mount to wall with heavy-duty screws',
        'Test stability and adjust as needed'
      ],
      tools: ['Drill', 'Screwdriver', 'Sandpaper', 'Wood stain', 'L-brackets', 'Level']
    },
    {
      title: 'Wooden Plank Wall Art',
      description: 'Create rustic wall art using reclaimed wooden planks and paint. This artistic project transforms old wood into stunning wall decor that adds warmth and character to any space. The natural wood grain combined with your creative design creates a unique piece that reflects your personal style and environmental consciousness.',
      materials: ['wooden planks', 'acrylic paint', 'brushes', 'wood stain', 'hanging hardware'],
      difficulty: 'Easy' as const,
      estimatedTime: '2 hours',
      tips: ['Plan your design', 'Use quality paint', 'Seal the wood', 'Hang securely'],
      steps: [
        'Sand wooden planks until smooth',
        'Apply wood stain and let dry',
        'Plan your artistic design on paper',
        'Paint your design on the planks',
        'Let paint dry completely',
        'Apply clear sealant for protection',
        'Attach hanging hardware to the back',
        'Mount on your wall'
      ],
      tools: ['Sandpaper', 'Paint brushes', 'Acrylic paint', 'Wood stain', 'Hanging hardware']
    },
    {
      title: 'Wooden Branch Chandelier',
      description: 'Create a natural chandelier using wooden branches and LED lights. This organic lighting fixture brings the beauty of nature indoors while providing ambient lighting. The irregular shapes of the branches create unique shadows and patterns, making each piece one-of-a-kind and perfect for rustic or modern interior designs.',
      materials: ['wooden branches', 'LED string lights', 'wire', 'drill', 'hanging chain'],
      difficulty: 'Hard' as const,
      estimatedTime: '5 hours',
      tips: ['Choose strong branches', 'Use LED for safety', 'Plan the design', 'Test weight'],
      steps: [
        'Select sturdy wooden branches of various sizes',
        'Sand all branches until smooth',
        'Drill holes for LED light placement',
        'Weave LED string lights through the branches',
        'Create a hanging frame from wire',
        'Attach all branches to the frame',
        'Add hanging chain for ceiling mount',
        'Test the lighting and weight distribution'
      ],
      tools: ['Drill', 'Wire', 'LED lights', 'Pliers', 'Hanging chain', 'Sandpaper']
    },
    {
      title: 'Wooden Pallet Garden Bed',
      description: 'Build raised garden beds using wooden pallets for growing vegetables and herbs. This project creates an elevated growing space that improves drainage and makes gardening more accessible. Perfect for small yards or patios, the raised beds help organize your garden while providing better soil control and easier maintenance.',
      materials: ['wooden pallets', 'screws', 'landscape fabric', 'soil', 'plants'],
      difficulty: 'Medium' as const,
      estimatedTime: '4 hours',
      tips: ['Choose untreated pallets', 'Line with fabric', 'Add drainage holes', 'Fill with quality soil'],
      steps: [
        'Disassemble wooden pallets carefully',
        'Sand all wood surfaces until smooth',
        'Cut pallet pieces to desired bed dimensions',
        'Assemble the bed frame with screws',
        'Line the bottom with landscape fabric',
        'Add drainage holes if needed',
        'Fill with quality potting soil',
        'Plant your vegetables or herbs'
      ],
      tools: ['Screwdriver', 'Saw', 'Sandpaper', 'Landscape fabric', 'Soil', 'Plants']
    },
    {
      title: 'Wooden Crate Wine Rack',
      description: 'Create a stylish wine storage solution using wooden crates. This project transforms simple crates into an elegant wine rack that can hold multiple bottles while adding rustic charm to your dining room or kitchen. The modular design allows for easy expansion and can be customized to fit any space.',
      materials: ['wooden crates', 'wood stain', 'screws', 'brackets', 'sandpaper'],
      difficulty: 'Easy' as const,
      estimatedTime: '2 hours',
      tips: ['Stain for aesthetics', 'Use strong brackets', 'Space bottles properly', 'Mount securely'],
      steps: [
        'Sand all wooden crates until smooth',
        'Apply wood stain in your preferred color',
        'Let stain dry completely',
        'Arrange crates in your desired pattern',
        'Secure crates together with brackets',
        'Add wine bottle dividers if needed',
        'Mount to wall with heavy-duty screws',
        'Test stability and adjust as needed'
      ],
      tools: ['Sandpaper', 'Wood stain', 'Brackets', 'Screws', 'Drill', 'Level']
    },
    {
      title: 'Wooden Branch Coat Hooks',
      description: 'Create natural coat hooks using found wooden branches for a rustic entryway. This simple project adds organic beauty to your home while providing functional storage for coats, hats, and bags. Each branch is unique, creating a one-of-a-kind piece that reflects your personal style and love for nature.',
      materials: ['wooden branches', 'wooden board', 'hooks', 'screws', 'wood stain'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Choose sturdy branches', 'Sand smooth', 'Use strong hooks', 'Mount securely'],
      steps: [
        'Find interesting wooden branches of various sizes',
        'Sand all branches until smooth',
        'Cut branches to desired lengths',
        'Stain the branches and wooden board',
        'Drill holes in the board for mounting',
        'Attach hooks to the branches',
        'Mount the board to your wall',
        'Test the weight capacity'
      ],
      tools: ['Saw', 'Sandpaper', 'Drill', 'Wood stain', 'Hooks', 'Screws']
    },
    {
      title: 'Wooden Pallet Bookshelf',
      description: 'Build a unique bookshelf using wooden pallets for a rustic library feel. This project creates ample storage space for books, decorative items, and plants while adding character to any room. The natural wood grain and industrial look make it perfect for modern or farmhouse-style interiors.',
      materials: ['wooden pallets', 'wood screws', 'wood stain', 'brackets', 'sandpaper'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Plan the layout', 'Use strong screws', 'Stain for aesthetics', 'Secure to wall'],
      steps: [
        'Disassemble wooden pallets carefully',
        'Sand all wood surfaces until smooth',
        'Plan your bookshelf design and layout',
        'Cut wood pieces to desired dimensions',
        'Apply wood stain to all pieces',
        'Assemble the bookshelf with screws',
        'Add L-brackets for extra support',
        'Mount to wall with heavy-duty screws'
      ],
      tools: ['Saw', 'Screwdriver', 'Sandpaper', 'Wood stain', 'L-brackets', 'Level']
    },
    {
      title: 'Wooden Branch Wall Art',
      description: 'Create stunning wall art using natural wooden branches arranged in geometric patterns. This artistic project brings the beauty of nature indoors while creating a focal point for any room. The organic shapes and natural wood tones add warmth and texture to modern spaces, making it perfect for minimalist or bohemian interior styles.',
      materials: ['wooden branches', 'wooden frame', 'glue', 'wood stain', 'hanging hardware'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Plan the pattern', 'Use strong glue', 'Stain for consistency', 'Hang securely'],
      steps: [
        'Collect wooden branches of various sizes',
        'Sand all branches until smooth',
        'Plan your geometric pattern on paper',
        'Cut branches to required lengths',
        'Stain all branches for color consistency',
        'Arrange branches in your chosen pattern',
        'Glue branches to the wooden frame',
        'Add hanging hardware and mount on wall'
      ],
      tools: ['Saw', 'Sandpaper', 'Wood stain', 'Strong glue', 'Wooden frame', 'Hanging hardware']
    }
  ],
  cardboard: [
    {
      title: 'Cardboard Storage Organizer',
      description: 'Build a stylish storage solution for your desk or closet using cardboard boxes. This customizable organizer helps declutter your space while providing easy access to frequently used items. The modular design allows you to create compartments for different categories of items, making organization simple and efficient.',
      materials: ['cardboard boxes', 'fabric', 'glue', 'scissors', 'decorative paper'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Measure carefully', 'Use strong glue', 'Add fabric lining', 'Label compartments'],
      steps: [
        'Measure and plan your organizer design',
        'Cut cardboard pieces to size using a craft knife',
        'Create compartments by cutting and folding cardboard',
        'Use strong glue to assemble the structure',
        'Line compartments with fabric or decorative paper',
        'Add labels to each compartment',
        'Reinforce corners with extra cardboard strips',
        'Paint or decorate the exterior as desired'
      ],
      tools: ['Craft knife', 'Ruler', 'Strong glue', 'Fabric', 'Decorative paper', 'Paint']
    },
    {
      title: 'Cardboard Playhouse',
      description: 'Create an imaginative play space for children using large cardboard boxes. This creative project provides hours of entertainment while encouraging imaginative play and creativity. The playhouse can be customized with windows, doors, and decorations, making it a unique space that grows with your child\'s imagination.',
      materials: ['large cardboard boxes', 'markers', 'scissors', 'tape', 'decorative materials'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Plan the design', 'Cut windows and doors', 'Decorate with colors', 'Make it sturdy'],
      steps: [
        'Plan the playhouse design and layout',
        'Cut windows and doors using a craft knife',
        'Reinforce the structure with additional cardboard',
        'Use tape to secure all joints and connections',
        'Decorate with markers, paint, or colored paper',
        'Add curtains or shutters to windows',
        'Create a door that opens and closes',
        'Test stability and make final adjustments'
      ],
      tools: ['Craft knife', 'Strong tape', 'Markers', 'Paint', 'Colored paper', 'Scissors']
    },
    {
      title: 'Cardboard Desk Organizer',
      description: 'Build a comprehensive desk organizer using cardboard to keep your workspace tidy and efficient. This modular system can be customized to hold pens, papers, files, and small electronics while adding a personal touch to your office or study area. The lightweight design makes it easy to rearrange as your needs change.',
      materials: ['cardboard boxes', 'fabric', 'glue', 'scissors', 'decorative paper'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Measure desk space', 'Use strong glue', 'Add fabric lining', 'Label compartments'],
      steps: [
        'Measure your desk space and plan the organizer',
        'Cut cardboard pieces to size using a craft knife',
        'Create compartments by cutting and folding cardboard',
        'Use strong glue to assemble the structure',
        'Line compartments with fabric or decorative paper',
        'Add labels to each compartment',
        'Reinforce corners with extra cardboard strips',
        'Arrange on your desk and test functionality'
      ],
      tools: ['Craft knife', 'Ruler', 'Strong glue', 'Fabric', 'Decorative paper', 'Labels']
    },
    {
      title: 'Cardboard Magazine Holder',
      description: 'Create stylish magazine holders using cardboard to organize your reading materials. This simple project helps keep magazines, catalogs, and papers organized while adding a decorative element to your living room or office. The holders can be painted or covered with fabric to match your decor.',
      materials: ['cardboard', 'fabric', 'glue', 'scissors', 'paint', 'decorative paper'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use thick cardboard', 'Reinforce corners', 'Decorate to match decor', 'Make multiple holders'],
      steps: [
        'Cut cardboard into rectangular pieces',
        'Score and fold to create the holder shape',
        'Reinforce corners with extra cardboard strips',
        'Cover with fabric or decorative paper',
        'Glue all edges securely',
        'Paint or decorate the exterior',
        'Let dry completely before use',
        'Arrange magazines and test stability'
      ],
      tools: ['Craft knife', 'Fabric', 'Strong glue', 'Scissors', 'Paint', 'Decorative paper']
    },
    {
      title: 'Cardboard Cat Scratching Post',
      description: 'Build a cat scratching post using cardboard to satisfy your feline friend\'s natural scratching instincts. This project creates a vertical scratching surface that helps protect your furniture while providing entertainment for your cat. The design can be customized with different heights and textures.',
      materials: ['cardboard tubes', 'cardboard', 'rope', 'glue', 'scissors', 'carpet'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick cardboard', 'Wrap with rope', 'Make it stable', 'Add carpet texture'],
      steps: [
        'Cut cardboard tubes to desired height',
        'Create a stable base from thick cardboard',
        'Glue tubes to the base securely',
        'Wrap tubes with sisal rope or carpet',
        'Add additional cardboard platforms',
        'Reinforce all connections with glue',
        'Test stability and adjust as needed',
        'Introduce to your cat gradually'
      ],
      tools: ['Craft knife', 'Sisal rope', 'Strong glue', 'Scissors', 'Carpet', 'Measuring tape']
    },
    {
      title: 'Cardboard Picture Frame',
      description: 'Create unique picture frames using cardboard to display your favorite photos and artwork. This project allows for endless customization with different shapes, sizes, and decorative elements. The frames can be painted, covered with fabric, or decorated with various materials to match your style.',
      materials: ['cardboard', 'fabric', 'glue', 'scissors', 'paint', 'decorative elements'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use thick cardboard', 'Measure photos carefully', 'Decorate creatively', 'Add hanging hardware'],
      steps: [
        'Cut cardboard into frame pieces',
        'Create a window for the photo',
        'Assemble the frame with glue',
        'Cover with fabric or decorative paper',
        'Paint or decorate the exterior',
        'Add a stand or hanging hardware',
        'Insert your photo',
        'Display proudly in your home'
      ],
      tools: ['Craft knife', 'Fabric', 'Strong glue', 'Scissors', 'Paint', 'Hanging hardware']
    },
    {
      title: 'Cardboard Laptop Stand',
      description: 'Build a laptop stand using cardboard to improve your ergonomic setup and reduce neck strain. This adjustable stand elevates your laptop to eye level while providing ventilation to prevent overheating. The lightweight design makes it portable and perfect for home offices or co-working spaces.',
      materials: ['thick cardboard', 'glue', 'scissors', 'ruler', 'paint', 'non-slip material'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick cardboard', 'Measure laptop dimensions', 'Add ventilation holes', 'Make it adjustable'],
      steps: [
        'Measure your laptop dimensions',
        'Cut cardboard pieces for the stand base',
        'Create an angled platform for the laptop',
        'Add ventilation holes for airflow',
        'Assemble with strong glue',
        'Add non-slip material to the surface',
        'Paint or decorate the exterior',
        'Test with your laptop and adjust angle'
      ],
      tools: ['Craft knife', 'Ruler', 'Strong glue', 'Scissors', 'Paint', 'Non-slip material']
    },
    {
      title: 'Cardboard Seed Starting Trays',
      description: 'Create biodegradable seed starting trays using cardboard for your garden. These eco-friendly trays can be planted directly in the ground, reducing transplant shock and waste. Perfect for starting vegetables, herbs, and flowers, they provide an affordable and sustainable solution for home gardeners.',
      materials: ['cardboard', 'scissors', 'glue', 'soil', 'seeds', 'water'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use untreated cardboard', 'Make drainage holes', 'Keep moist', 'Plant directly in ground'],
      steps: [
        'Cut cardboard into small rectangular pieces',
        'Fold edges to create shallow trays',
        'Glue corners to secure the shape',
        'Make small drainage holes in the bottom',
        'Fill with seed starting mix',
        'Plant your seeds according to package directions',
        'Water gently and keep moist',
        'Transplant entire tray when ready'
      ],
      tools: ['Scissors', 'Strong glue', 'Seed starting mix', 'Seeds', 'Water', 'Spray bottle']
    },
    {
      title: 'Cardboard Wall Art',
      description: 'Create stunning wall art using cardboard cutouts and paint to add personality to your space. This artistic project allows you to create custom designs, geometric patterns, or abstract art that reflects your personal style. The lightweight nature makes it easy to hang and rearrange as desired.',
      materials: ['cardboard', 'acrylic paint', 'brushes', 'scissors', 'hanging hardware', 'glue'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Plan your design', 'Use quality paint', 'Layer for depth', 'Hang securely'],
      steps: [
        'Plan your wall art design on paper',
        'Cut cardboard into your desired shapes',
        'Layer pieces to create depth and dimension',
        'Prime with white paint if needed',
        'Apply base colors with brushes',
        'Add details and patterns',
        'Let paint dry completely',
        'Attach hanging hardware and mount'
      ],
      tools: ['Craft knife', 'Acrylic paint', 'Paint brushes', 'Scissors', 'Hanging hardware', 'Strong glue']
    }
  ],
  glass: [
    {
      title: 'Glass Jar Terrarium',
      description: 'Create a miniature ecosystem in a glass jar with plants and decorative elements. This self-contained garden requires minimal maintenance while providing a beautiful green accent for any room. The glass container creates a humid environment perfect for small plants and moss, making it an ideal project for beginners or those with limited space.',
      materials: ['glass jars', 'small plants', 'pebbles', 'soil', 'moss', 'decorative stones'],
      difficulty: 'Easy' as const,
      estimatedTime: '45 minutes',
      tips: ['Layer pebbles first', 'Add activated charcoal', 'Choose small plants', 'Mist regularly'],
      steps: [
        'Clean the glass jar thoroughly',
        'Add a layer of pebbles for drainage',
        'Add activated charcoal to prevent mold',
        'Add a layer of soil',
        'Plant small succulents or moss',
        'Add decorative stones and elements',
        'Mist lightly with water',
        'Place in indirect sunlight'
      ],
      tools: ['Glass jar', 'Pebbles', 'Activated charcoal', 'Soil', 'Small plants', 'Spray bottle']
    },
    {
      title: 'Glass Bottle Vase Collection',
      description: 'Transform wine bottles into elegant vases with creative painting techniques. This artistic project creates a unique collection of decorative vases that add color and personality to any room. The painted bottles can be arranged in groups or used individually to display fresh flowers, dried arrangements, or as standalone decorative pieces.',
      materials: ['wine bottles', 'acrylic paint', 'brushes', 'varnish', 'flowers'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Clean bottles thoroughly', 'Prime with white paint', 'Use multiple colors', 'Seal with varnish'],
      steps: [
        'Remove labels and clean bottles thoroughly',
        'Prime with white acrylic paint',
        'Design your pattern or color scheme',
        'Apply base colors with brushes',
        'Add decorative details and patterns',
        'Let paint dry completely',
        'Apply clear varnish for protection',
        'Arrange with fresh flowers'
      ],
      tools: ['Wine bottles', 'Acrylic paint', 'Paint brushes', 'Clear varnish', 'Flowers']
    },
    {
      title: 'Glass Jar Herb Garden',
      description: 'Create a compact indoor herb garden using glass jars for fresh cooking ingredients. This space-efficient project allows you to grow herbs year-round in your kitchen or windowsill. The clear glass lets you monitor root growth and water levels while creating a beautiful green display that enhances your cooking experience.',
      materials: ['glass jars', 'herb seeds', 'potting soil', 'pebbles', 'water', 'labels'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Choose small herbs', 'Add drainage layer', 'Label each jar', 'Place in sunny spot'],
      steps: [
        'Clean glass jars thoroughly',
        'Add a layer of pebbles for drainage',
        'Fill with potting soil',
        'Plant herb seeds according to package directions',
        'Water gently and label each jar',
        'Place in a sunny windowsill',
        'Water regularly and monitor growth',
        'Harvest herbs as needed for cooking'
      ],
      tools: ['Glass jars', 'Herb seeds', 'Potting soil', 'Pebbles', 'Water', 'Labels']
    },
    {
      title: 'Glass Bottle Wind Chimes',
      description: 'Create beautiful wind chimes using glass bottles of different sizes to produce melodic sounds. This decorative project adds both visual and auditory appeal to your outdoor space while repurposing glass waste. The different bottle sizes create varying tones that harmonize in the breeze.',
      materials: ['glass bottles', 'drill', 'string', 'beads', 'wooden hanger', 'hooks'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Drill carefully', 'Use different bottle sizes', 'Space bottles evenly', 'Test sound quality'],
      steps: [
        'Clean glass bottles thoroughly',
        'Drill holes in the bottom of each bottle',
        'Cut strings of different lengths',
        'Thread strings through bottle holes',
        'Add decorative beads to strings',
        'Attach bottles to a wooden hanger',
        'Test the sound and adjust string lengths',
        'Hang in a location where it can catch the wind'
      ],
      tools: ['Glass bottles', 'Drill', 'String', 'Beads', 'Wooden hanger', 'Hooks']
    },
    {
      title: 'Glass Jar Storage System',
      description: 'Build an organized storage system using glass jars for pantry items, craft supplies, or small collections. This transparent storage solution allows you to see contents at a glance while keeping items fresh and protected. The uniform appearance creates a clean, organized look that works in any room.',
      materials: ['glass jars', 'wooden board', 'screws', 'labels', 'markers', 'hooks'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use uniform jar sizes', 'Label clearly', 'Mount securely', 'Group by category'],
      steps: [
        'Clean and dry glass jars thoroughly',
        'Create labels for different categories',
        'Attach jar lids to a wooden board',
        'Screw the board to your wall',
        'Fill jars with your items',
        'Screw jars onto the mounted lids',
        'Add additional labels as needed',
        'Organize by category for easy access'
      ],
      tools: ['Glass jars', 'Wooden board', 'Screws', 'Labels', 'Markers', 'Hooks']
    },
    {
      title: 'Glass Bottle Candle Holders',
      description: 'Transform glass bottles into elegant candle holders for ambient lighting. This simple project creates beautiful centerpieces for dining tables, mantels, or outdoor spaces. The glass diffuses candlelight beautifully while protecting the flame from wind, making it perfect for both indoor and outdoor use.',
      materials: ['glass bottles', 'candles', 'sand', 'decorative elements', 'ribbon', 'paint'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Choose appropriate bottle sizes', 'Add sand for stability', 'Decorate creatively', 'Use LED candles for safety'],
      steps: [
        'Clean glass bottles thoroughly',
        'Add sand or decorative stones to the bottom',
        'Place candles inside the bottles',
        'Decorate with ribbon, paint, or other elements',
        'Arrange in groups for maximum impact',
        'Light candles and enjoy the ambiance',
        'Use LED candles for outdoor safety',
        'Store carefully when not in use'
      ],
      tools: ['Glass bottles', 'Candles', 'Sand', 'Decorative elements', 'Ribbon', 'Paint']
    },
    {
      title: 'Glass Jar Terrarium Garden',
      description: 'Create a miniature garden ecosystem using glass jars to bring nature indoors. This low-maintenance project creates a self-contained environment that requires minimal care while providing a beautiful green accent for any room. Perfect for small spaces or as a unique gift for plant lovers.',
      materials: ['large glass jars', 'small plants', 'pebbles', 'soil', 'moss', 'decorative stones'],
      difficulty: 'Easy' as const,
      estimatedTime: '45 minutes',
      tips: ['Choose small plants', 'Layer materials properly', 'Don\'t overwater', 'Place in indirect light'],
      steps: [
        'Clean glass jars thoroughly',
        'Add a layer of pebbles for drainage',
        'Add activated charcoal to prevent mold',
        'Add a layer of soil',
        'Plant small succulents or moss',
        'Add decorative stones and elements',
        'Mist lightly with water',
        'Place in indirect sunlight'
      ],
      tools: ['Large glass jars', 'Small plants', 'Pebbles', 'Soil', 'Moss', 'Spray bottle']
    },
    {
      title: 'Glass Bottle Water Feature',
      description: 'Build a small water feature using glass bottles to create a soothing sound and visual element. This project adds a calming water feature to your garden or patio while repurposing glass waste. The gentle sound of flowing water creates a peaceful atmosphere perfect for relaxation.',
      materials: ['glass bottles', 'pump', 'tubing', 'container', 'decorative stones', 'water'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Use a small pump', 'Plan the water flow', 'Test the system', 'Add decorative elements'],
      steps: [
        'Clean glass bottles thoroughly',
        'Create a water reservoir container',
        'Install a small water pump',
        'Arrange bottles to create water flow',
        'Connect tubing between bottles',
        'Add decorative stones and elements',
        'Test the water circulation',
        'Adjust flow rate and enjoy'
      ],
      tools: ['Glass bottles', 'Water pump', 'Tubing', 'Container', 'Decorative stones', 'Water']
    },
    {
      title: 'Glass Jar Spice Rack',
      description: 'Create an organized spice rack using glass jars to keep your cooking ingredients fresh and accessible. This transparent storage solution allows you to see spice levels at a glance while protecting contents from light and air. The uniform appearance creates a professional kitchen look.',
      materials: ['glass jars', 'wooden board', 'screws', 'labels', 'spices', 'funnel'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use uniform jar sizes', 'Label clearly', 'Store in cool place', 'Check expiration dates'],
      steps: [
        'Clean glass jars thoroughly',
        'Create labels for different spices',
        'Transfer spices to glass jars',
        'Attach jar lids to wooden board',
        'Mount board to wall or inside cabinet',
        'Screw jars onto mounted lids',
        'Organize alphabetically or by frequency of use',
        'Update labels as needed'
      ],
      tools: ['Glass jars', 'Wooden board', 'Screws', 'Labels', 'Spices', 'Funnel']
    },
    {
      title: 'Glass Bottle Bird Feeder',
      description: 'Create a unique bird feeder using glass bottles to attract wildlife to your garden. This innovative design provides a consistent food source for birds while adding a decorative element to your outdoor space. The glass construction is weather-resistant and easy to clean and refill.',
      materials: ['glass bottles', 'wooden base', 'funnel', 'bird seed', 'string', 'hooks'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick glass bottles', 'Create proper feeding holes', 'Mount securely', 'Refill regularly'],
      steps: [
        'Clean glass bottles thoroughly',
        'Create feeding holes in the bottle',
        'Build a stable wooden base',
        'Attach bottle to the base',
        'Add a funnel for easy refilling',
        'Fill with appropriate bird seed',
        'Mount in a safe location',
        'Monitor bird activity and refill as needed'
      ],
      tools: ['Glass bottles', 'Wooden base', 'Funnel', 'Bird seed', 'String', 'Hooks']
    }
  ],
  metal: [
    {
      title: 'Wire Sculpture Art',
      description: 'Create beautiful wire sculptures using old electrical wires and cables. This artistic project transforms electronic waste into stunning decorative pieces that add modern flair to any space. The metallic wires can be bent and shaped into abstract forms, animals, or geometric patterns, creating unique art that reflects your creativity.',
      materials: ['metal wires', 'wire cutters', 'pliers', 'base material', 'paint'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Use different wire gauges', 'Plan your design', 'Secure ends properly', 'Add color'],
      steps: [
        'Collect various types of metal wires',
        'Plan your sculpture design on paper',
        'Cut wires to different lengths',
        'Bend and shape wires using pliers',
        'Twist and weave wires together',
        'Secure all connections with wire ties',
        'Mount on a sturdy base',
        'Paint or leave natural metal finish'
      ],
      tools: ['Wire cutters', 'Pliers', 'Wire ties', 'Base material', 'Paint', 'Brushes']
    },
    {
      title: 'Metal Wire Jewelry Organizer',
      description: 'Create a stylish jewelry organizer using metal wires and hooks. This functional art piece keeps your jewelry collection organized while adding a decorative element to your bedroom or dressing area. The wire design allows for easy access to all pieces while preventing tangles and damage.',
      materials: ['metal wires', 'hooks', 'wooden frame', 'paint', 'wire cutters'],
      difficulty: 'Easy' as const,
      estimatedTime: '2 hours',
      tips: ['Use strong wire', 'Space hooks evenly', 'Paint for aesthetics', 'Mount securely'],
      steps: [
        'Cut metal wires to desired lengths',
        'Bend wires into decorative shapes',
        'Attach hooks to wire ends',
        'Paint the wooden frame',
        'Mount wires to the frame',
        'Add additional hooks as needed',
        'Test the weight capacity',
        'Mount on wall or place on dresser'
      ],
      tools: ['Wire cutters', 'Pliers', 'Hooks', 'Wooden frame', 'Paint', 'Drill']
    },
    {
      title: 'Tin Can Wind Chimes',
      description: 'Create beautiful wind chimes using different sized tin cans and decorative elements. This musical project adds both visual and auditory appeal to your outdoor space while repurposing metal waste. The different can sizes create varying tones that harmonize in the breeze, creating a peaceful atmosphere.',
      materials: ['tin cans', 'drill', 'string', 'beads', 'paint', 'hooks'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Drill holes carefully', 'Paint in bright colors', 'Vary can sizes', 'Test sound quality'],
      steps: [
        'Clean and dry tin cans thoroughly',
        'Drill holes in the bottom of each can',
        'Paint cans in bright, weather-resistant colors',
        'Cut strings of different lengths',
        'Thread strings through can holes',
        'Add decorative beads to strings',
        'Attach to a wooden or metal hanger',
        'Test the sound and adjust string lengths'
      ],
      tools: ['Tin cans', 'Drill', 'Paint', 'String', 'Beads', 'Hooks', 'Wooden hanger']
    },
    {
      title: 'Metal Wire Plant Trellis',
      description: 'Build a decorative plant trellis using metal wires and stakes. This functional garden feature provides support for climbing plants while adding visual interest to your outdoor space. The wire design can be customized to match your garden style and plant needs.',
      materials: ['metal wires', 'metal stakes', 'wire cutters', 'pliers', 'paint'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use galvanized wire', 'Space evenly', 'Secure connections', 'Paint for rust protection'],
      steps: [
        'Cut metal stakes to desired height',
        'Drive stakes into the ground',
        'Cut metal wires to appropriate lengths',
        'Weave wires between stakes',
        'Secure all wire connections',
        'Create decorative patterns',
        'Paint with rust-resistant paint',
        'Test stability and adjust as needed'
      ],
      tools: ['Wire cutters', 'Pliers', 'Metal stakes', 'Hammer', 'Paint', 'Brush']
    },
    {
      title: 'Metal Wire Basket',
      description: 'Create a functional wire basket for storage using metal wires. This durable storage solution is perfect for organizing items in your home, office, or workshop. The open design allows for easy visibility of contents while providing ventilation, making it ideal for storing produce, craft supplies, or small tools.',
      materials: ['metal wires', 'wire cutters', 'pliers', 'wire ties', 'paint'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Use thick wire for base', 'Weave tightly', 'Secure all ends', 'Add handles'],
      steps: [
        'Cut metal wires into equal lengths',
        'Create the base by weaving wires',
        'Build up the sides by adding more wires',
        'Weave wires in a basket pattern',
        'Secure all connections with wire ties',
        'Create handles from thicker wire',
        'Trim any sharp ends',
        'Paint for protection and aesthetics'
      ],
      tools: ['Wire cutters', 'Pliers', 'Wire ties', 'Paint', 'Brushes', 'Gloves']
    },
    {
      title: 'Metal Can Planters',
      description: 'Transform metal cans into stylish planters for your garden or indoor plants. This eco-friendly project repurposes food cans while creating unique containers that add industrial charm to your space. The metal construction provides excellent drainage and durability, making it perfect for both indoor and outdoor use.',
      materials: ['metal cans', 'drill', 'paint', 'soil', 'plants', 'decorative elements'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Drill drainage holes', 'Paint for aesthetics', 'Choose appropriate plants', 'Group for impact'],
      steps: [
        'Clean metal cans thoroughly',
        'Drill drainage holes in the bottom',
        'Paint cans in your desired colors',
        'Let paint dry completely',
        'Add a layer of pebbles for drainage',
        'Fill with potting soil',
        'Plant your chosen plants',
        'Arrange in groups for visual impact'
      ],
      tools: ['Metal cans', 'Drill', 'Paint', 'Soil', 'Plants', 'Decorative elements']
    },
    {
      title: 'Metal Wire Wall Hooks',
      description: 'Create decorative wall hooks using metal wire for hanging coats, bags, or decorative items. This simple project adds both functionality and artistic flair to your entryway or bedroom. The wire can be bent into various shapes and designs, allowing for endless customization to match your personal style.',
      materials: ['metal wire', 'wire cutters', 'pliers', 'wooden board', 'screws', 'paint'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use thick wire', 'Bend carefully', 'Mount securely', 'Paint for aesthetics'],
      steps: [
        'Cut metal wire into desired lengths',
        'Bend wire into hook shapes using pliers',
        'Create decorative patterns if desired',
        'Paint the wooden board',
        'Drill holes in the board for mounting',
        'Attach wire hooks to the board',
        'Mount the board to your wall',
        'Test the weight capacity'
      ],
      tools: ['Wire cutters', 'Pliers', 'Wooden board', 'Screws', 'Paint', 'Drill']
    },
    {
      title: 'Metal Sheet Garden Markers',
      description: 'Create durable garden markers using metal sheets to identify your plants and vegetables. This weather-resistant solution will last for years while adding a professional look to your garden. The metal can be painted or engraved with plant names, making it easy to keep track of your growing plants.',
      materials: ['metal sheets', 'wire', 'paint', 'markers', 'wire cutters', 'pliers'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use weather-resistant paint', 'Write clearly', 'Make stakes long enough', 'Group by plant type'],
      steps: [
        'Cut metal sheets into rectangular pieces',
        'Cut wire into stakes for the markers',
        'Bend wire to create stakes',
        'Paint metal pieces with weather-resistant paint',
        'Write plant names on the markers',
        'Attach metal pieces to wire stakes',
        'Place markers in your garden',
        'Update as plants grow'
      ],
      tools: ['Metal sheets', 'Wire', 'Paint', 'Markers', 'Wire cutters', 'Pliers']
    },
    {
      title: 'Metal Wire Jewelry Tree',
      description: 'Build a decorative jewelry tree using metal wire to organize and display your jewelry collection. This elegant solution keeps necklaces, bracelets, and rings untangled while adding a beautiful decorative element to your bedroom or dressing area. The wire can be shaped into various tree designs to match your decor.',
      materials: ['metal wire', 'wire cutters', 'pliers', 'base material', 'paint', 'decorative elements'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick wire for stability', 'Create multiple branches', 'Paint for aesthetics', 'Make it stable'],
      steps: [
        'Cut metal wire into various lengths',
        'Bend wire to create tree trunk and branches',
        'Create multiple branches for different jewelry types',
        'Secure all connections with wire ties',
        'Attach to a stable base',
        'Paint the entire structure',
        'Add decorative elements if desired',
        'Hang your jewelry and enjoy'
      ],
      tools: ['Wire cutters', 'Pliers', 'Base material', 'Paint', 'Wire ties', 'Decorative elements']
    },
    {
      title: 'Metal Can Storage System',
      description: 'Create an organized storage system using metal cans for small items like screws, nails, or craft supplies. This modular solution keeps small items organized while adding an industrial look to your workshop or craft room. The cans can be painted and labeled for easy identification.',
      materials: ['metal cans', 'wooden board', 'screws', 'paint', 'labels', 'drill'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use uniform can sizes', 'Label clearly', 'Mount securely', 'Group by category'],
      steps: [
        'Clean metal cans thoroughly',
        'Paint cans in your desired colors',
        'Create labels for different categories',
        'Attach can lids to wooden board',
        'Screw the board to your wall',
        'Fill cans with your items',
        'Screw cans onto mounted lids',
        'Organize by category for easy access'
      ],
      tools: ['Metal cans', 'Wooden board', 'Screws', 'Paint', 'Labels', 'Drill']
    },
    {
      title: 'Metal Wire Plant Support',
      description: 'Build a decorative plant support using metal wire to help your climbing plants grow upward. This functional art piece provides support for vines and climbing plants while adding visual interest to your garden. The wire can be shaped into various designs to complement your garden style.',
      materials: ['metal wire', 'wire cutters', 'pliers', 'paint', 'stakes', 'wire ties'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick wire', 'Create interesting shapes', 'Paint for rust protection', 'Secure to ground'],
      steps: [
        'Cut metal wire into desired lengths',
        'Bend wire into decorative shapes',
        'Create climbing supports and trellises',
        'Secure all connections with wire ties',
        'Paint with rust-resistant paint',
        'Drive stakes into the ground',
        'Attach wire structures to stakes',
        'Guide plants to climb the supports'
      ],
      tools: ['Wire cutters', 'Pliers', 'Paint', 'Stakes', 'Wire ties', 'Hammer']
    },
    {
      title: 'Metal Wire Candle Holders',
      description: 'Create elegant candle holders using metal wire to add ambient lighting to your space. This artistic project creates beautiful centerpieces that cast interesting shadows while protecting candle flames. The wire can be bent into various shapes and designs to match your decor style.',
      materials: ['metal wire', 'wire cutters', 'pliers', 'candles', 'base material', 'paint'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use thick wire', 'Create stable base', 'Test with LED candles', 'Paint for aesthetics'],
      steps: [
        'Cut metal wire into various lengths',
        'Bend wire into decorative shapes',
        'Create holders for different candle sizes',
        'Attach to stable base material',
        'Paint the entire structure',
        'Test with LED candles for safety',
        'Arrange in groups for maximum impact',
        'Enjoy the ambient lighting'
      ],
      tools: ['Wire cutters', 'Pliers', 'Candles', 'Base material', 'Paint', 'Wire ties']
    }
  ],
  'e-waste': [
    {
      title: 'Electronic Parts Art',
      description: 'Create unique wall art using circuit boards and electronic components. This artistic project transforms electronic waste into stunning decorative pieces that showcase the beauty of technology. The intricate patterns and metallic surfaces create a modern, industrial aesthetic that adds character to any space.',
      materials: ['old circuit boards', 'electronic components', 'frame', 'glue', 'LED lights'],
      difficulty: 'Hard' as const,
      estimatedTime: '6 hours',
      tips: ['Clean components', 'Plan the layout', 'Use LED accents', 'Frame professionally'],
      steps: [
        'Clean all electronic components thoroughly',
        'Plan your artistic layout on paper',
        'Arrange components on a backing board',
        'Glue components in place securely',
        'Add LED lights for accent lighting',
        'Frame the artwork professionally',
        'Test all electrical connections',
        'Mount on wall with proper hardware'
      ],
      tools: ['Circuit boards', 'Electronic components', 'Frame', 'Strong glue', 'LED lights', 'Backing board']
    },
    {
      title: 'Old Phone Plant Holder',
      description: 'Transform old smartphones into unique plant holders for small succulents or herbs. This creative project gives new life to outdated devices while creating a conversation piece for your home or office. The phone screen can be removed to create a perfect growing space for small plants.',
      materials: ['old smartphones', 'small plants', 'soil', 'drill', 'paint', 'decorative elements'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Remove screen carefully', 'Add drainage holes', 'Choose small plants', 'Decorate creatively'],
      steps: [
        'Remove the phone screen and internal components',
        'Drill drainage holes in the bottom',
        'Clean the phone case thoroughly',
        'Paint or decorate the exterior',
        'Add a layer of pebbles for drainage',
        'Fill with potting soil',
        'Plant small succulents or herbs',
        'Place in a sunny location'
      ],
      tools: ['Old smartphones', 'Small plants', 'Soil', 'Drill', 'Paint', 'Decorative elements']
    },
    {
      title: 'Circuit Board Coasters',
      description: 'Create unique coasters using old circuit boards to protect your furniture while showcasing technology. This practical project repurposes electronic waste into functional home accessories that add a modern, tech-inspired look to your living space.',
      materials: ['old circuit boards', 'cork backing', 'glue', 'scissors', 'varnish', 'felt'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Cut boards carefully', 'Add cork backing', 'Seal with varnish', 'Make multiple sets'],
      steps: [
        'Cut circuit boards into coaster-sized pieces',
        'Cut cork backing to match',
        'Glue cork to the back of circuit boards',
        'Sand edges smooth',
        'Apply clear varnish for protection',
        'Add felt pads to the bottom',
        'Let dry completely',
        'Use to protect your furniture'
      ],
      tools: ['Circuit boards', 'Cork backing', 'Strong glue', 'Scissors', 'Varnish', 'Felt']
    },
    {
      title: 'Electronic Component Jewelry',
      description: 'Create unique jewelry pieces using electronic components like resistors, capacitors, and small circuit boards. This artistic project transforms electronic waste into wearable art that appeals to tech enthusiasts and fashion-forward individuals.',
      materials: ['electronic components', 'jewelry findings', 'wire', 'pliers', 'paint', 'varnish'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Choose small components', 'Use jewelry findings', 'Paint for aesthetics', 'Seal with varnish'],
      steps: [
        'Clean electronic components thoroughly',
        'Choose components for your jewelry design',
        'Paint components in desired colors',
        'Attach jewelry findings using wire',
        'Create earrings, necklaces, or bracelets',
        'Seal with clear varnish',
        'Test durability and adjust as needed',
        'Wear your unique electronic jewelry'
      ],
      tools: ['Electronic components', 'Jewelry findings', 'Wire', 'Pliers', 'Paint', 'Varnish']
    },
    {
      title: 'Old Computer Monitor Planter',
      description: 'Transform an old computer monitor into a unique planter for your garden or indoor plants. This creative project gives new life to outdated technology while creating a conversation piece that showcases your environmental consciousness and creativity.',
      materials: ['old computer monitor', 'plants', 'soil', 'drill', 'paint', 'decorative elements'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Remove screen carefully', 'Add drainage holes', 'Choose appropriate plants', 'Decorate creatively'],
      steps: [
        'Remove the monitor screen and internal components',
        'Drill drainage holes in the bottom',
        'Clean the monitor case thoroughly',
        'Paint or decorate the exterior',
        'Add a layer of pebbles for drainage',
        'Fill with potting soil',
        'Plant your chosen plants',
        'Place in a suitable location'
      ],
      tools: ['Old computer monitor', 'Plants', 'Soil', 'Drill', 'Paint', 'Decorative elements']
    },
    {
      title: 'Electronic Wire Wall Art',
      description: 'Create abstract wall art using old electronic wires and cables to add a modern, industrial touch to your space. This artistic project transforms electronic waste into stunning decorative pieces that showcase the beauty of technology and your environmental consciousness.',
      materials: ['old electronic wires', 'backing board', 'glue', 'paint', 'frame', 'wire cutters'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Use different wire colors', 'Plan your design', 'Secure wires properly', 'Frame professionally'],
      steps: [
        'Collect old electronic wires of various colors',
        'Plan your abstract design on paper',
        'Cut wires to desired lengths',
        'Arrange wires on backing board',
        'Glue wires in place securely',
        'Paint or leave natural wire colors',
        'Frame the artwork professionally',
        'Mount on wall with proper hardware'
      ],
      tools: ['Old electronic wires', 'Backing board', 'Strong glue', 'Paint', 'Frame', 'Wire cutters']
    },
    {
      title: 'Circuit Board Clock',
      description: 'Build a unique clock using old circuit boards as the face and electronic components as decorative elements. This functional art piece combines technology with timekeeping, creating a conversation piece that appeals to tech enthusiasts and modern design lovers.',
      materials: ['old circuit boards', 'clock mechanism', 'drill', 'glue', 'paint', 'numbers'],
      difficulty: 'Hard' as const,
      estimatedTime: '4 hours',
      tips: ['Choose large circuit board', 'Drill center hole carefully', 'Use electronic components for numbers', 'Test clock mechanism'],
      steps: [
        'Clean circuit board thoroughly',
        'Drill center hole for clock mechanism',
        'Arrange electronic components for numbers',
        'Glue components in place',
        'Install clock mechanism',
        'Paint or leave natural board colors',
        'Test clock functionality',
        'Mount on wall or place on desk'
      ],
      tools: ['Circuit boards', 'Clock mechanism', 'Drill', 'Strong glue', 'Paint', 'Electronic components']
    },
    {
      title: 'Electronic Component Keychain',
      description: 'Create unique keychains using electronic components like resistors, capacitors, and small circuit boards. This simple project transforms electronic waste into functional accessories that appeal to tech enthusiasts and make great gifts for electronics lovers.',
      materials: ['electronic components', 'keychain rings', 'wire', 'pliers', 'paint', 'varnish'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Choose small components', 'Use strong wire', 'Paint for aesthetics', 'Seal with varnish'],
      steps: [
        'Clean electronic components thoroughly',
        'Choose components for your keychain design',
        'Paint components in desired colors',
        'Attach to keychain rings using wire',
        'Create multiple keychains with different components',
        'Seal with clear varnish',
        'Test durability and adjust as needed',
        'Attach to your keys and enjoy'
      ],
      tools: ['Electronic components', 'Keychain rings', 'Wire', 'Pliers', 'Paint', 'Varnish']
    },
    {
      title: 'Old Hard Drive Clock',
      description: 'Transform an old hard drive into a unique clock that showcases the inner workings of technology. This creative project gives new life to outdated storage devices while creating a functional timepiece that appeals to tech enthusiasts and modern design lovers.',
      materials: ['old hard drive', 'clock mechanism', 'drill', 'glue', 'paint', 'numbers'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Remove platters carefully', 'Drill center hole', 'Use electronic components for numbers', 'Test clock mechanism'],
      steps: [
        'Remove hard drive platters and internal components',
        'Clean the hard drive case thoroughly',
        'Drill center hole for clock mechanism',
        'Arrange electronic components for numbers',
        'Glue components in place',
        'Install clock mechanism',
        'Paint or leave natural metal finish',
        'Test clock functionality and mount'
      ],
      tools: ['Old hard drive', 'Clock mechanism', 'Drill', 'Strong glue', 'Paint', 'Electronic components']
    },
    {
      title: 'Phone Stand from Old Electronics',
      description: 'Repurpose old phone cases and components into a functional phone stand.',
      materials: ['old phone cases', 'electronic parts', 'glue', 'sandpaper', 'paint'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Clean thoroughly', 'Sand rough edges', 'Test stability', 'Add non-slip base'],
      finalProductImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
      steps: [
        'Clean all electronic components thoroughly',
        'Sand rough edges and surfaces',
        'Plan the stand design and angles',
        'Glue components together securely',
        'Test stability with your phone',
        'Add non-slip material to the base',
        'Paint or decorate as desired',
        'Test final functionality'
      ],
      tools: ['Old phone cases', 'Electronic parts', 'Strong glue', 'Sandpaper', 'Paint', 'Non-slip material']
    }
  ],
  paper: [
    {
      title: 'Newspaper Seed Pots',
      description: 'Create biodegradable seed starting pots using newspapers for your garden. These eco-friendly pots can be planted directly in the ground, reducing transplant shock and waste. Perfect for starting vegetables, herbs, and flowers, they provide an affordable and sustainable solution for home gardeners.',
      materials: ['newspapers', 'scissors', 'potting soil', 'seeds', 'water', 'rubber bands'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Use black and white newsprint', 'Make drainage holes', 'Keep moist', 'Plant directly in ground'],
      steps: [
        'Cut newspapers into rectangular pieces',
        'Fold edges to create pot shapes',
        'Secure with rubber bands',
        'Make small drainage holes in the bottom',
        'Fill with seed starting mix',
        'Plant your seeds according to package directions',
        'Water gently and keep moist',
        'Transplant entire pot when ready'
      ],
      tools: ['Newspapers', 'Scissors', 'Seed starting mix', 'Seeds', 'Water', 'Rubber bands']
    },
    {
      title: 'Magazine Wall Art',
      description: 'Create stunning wall art using colorful magazine pages to add personality to your space. This artistic project allows you to create custom designs, collages, or abstract art that reflects your personal style. The glossy pages add texture and shine, creating unique pieces that are both beautiful and eco-friendly.',
      materials: ['magazines', 'glue', 'scissors', 'frame', 'backing board', 'varnish'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Choose colorful pages', 'Plan your design', 'Use strong glue', 'Frame professionally'],
      steps: [
        'Collect colorful magazine pages',
        'Plan your wall art design',
        'Cut pages into desired shapes',
        'Arrange pieces on backing board',
        'Glue pieces in place',
        'Let dry completely',
        'Apply clear varnish for protection',
        'Frame and mount on wall'
      ],
      tools: ['Magazines', 'Strong glue', 'Scissors', 'Frame', 'Backing board', 'Varnish']
    },
    {
      title: 'Paper Bag Gift Wrapping',
      description: 'Transform paper bags into beautiful gift wrapping that adds a personal touch to your presents. This creative project repurposes shopping bags while creating unique, eco-friendly wrapping that stands out from traditional paper. Perfect for birthdays, holidays, or special occasions.',
      materials: ['paper bags', 'scissors', 'ribbon', 'decorative elements', 'glue', 'markers'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Choose clean bags', 'Add decorative elements', 'Use colorful ribbon', 'Personalize with messages'],
      steps: [
        'Clean and flatten paper bags',
        'Cut bags to fit your gifts',
        'Add decorative elements like stickers or drawings',
        'Wrap gifts with the paper bags',
        'Secure with ribbon or twine',
        'Add personalized messages or tags',
        'Arrange for presentation',
        'Enjoy the eco-friendly wrapping'
      ],
      tools: ['Paper bags', 'Scissors', 'Ribbon', 'Decorative elements', 'Glue', 'Markers']
    },
    {
      title: 'Paper Tube Organizer',
      description: 'Create an organized storage system using paper tubes for small items like pens, pencils, or craft supplies. This modular solution keeps small items organized while adding a creative touch to your desk or craft room. The tubes can be painted and decorated to match your decor.',
      materials: ['paper tubes', 'cardboard base', 'glue', 'paint', 'labels', 'scissors'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Use uniform tube sizes', 'Paint for aesthetics', 'Label clearly', 'Make it stable'],
      steps: [
        'Collect paper tubes of various sizes',
        'Cut tubes to desired heights',
        'Paint tubes in your preferred colors',
        'Create a cardboard base',
        'Arrange tubes on the base',
        'Glue tubes in place',
        'Add labels to each tube',
        'Organize your items by category'
      ],
      tools: ['Paper tubes', 'Cardboard base', 'Strong glue', 'Paint', 'Labels', 'Scissors']
    },
    {
      title: 'Paper Plate Masks',
      description: 'Create fun and creative masks using paper plates for children\'s parties, Halloween, or costume events. This simple project provides hours of entertainment while encouraging creativity and imagination. The masks can be decorated with paint, markers, or other craft materials.',
      materials: ['paper plates', 'scissors', 'paint', 'markers', 'elastic string', 'decorative elements'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Cut eye holes carefully', 'Use bright colors', 'Add elastic string', 'Make multiple designs'],
      steps: [
        'Cut eye holes in paper plates',
        'Cut mouth holes if desired',
        'Paint plates in bright colors',
        'Add decorative elements with markers',
        'Punch holes for elastic string',
        'Attach elastic string for wearing',
        'Test fit and adjust as needed',
        'Enjoy your creative masks'
      ],
      tools: ['Paper plates', 'Scissors', 'Paint', 'Markers', 'Elastic string', 'Decorative elements']
    },
    {
      title: 'Paper Cup Wind Chimes',
      description: 'Create beautiful wind chimes using paper cups to add both visual and auditory appeal to your outdoor space. This decorative project repurposes disposable cups while creating a unique garden feature that moves and makes gentle sounds in the breeze.',
      materials: ['paper cups', 'string', 'beads', 'paint', 'wooden hanger', 'scissors'],
      difficulty: 'Easy' as const,
      estimatedTime: '1 hour',
      tips: ['Paint cups in bright colors', 'Use different cup sizes', 'Space evenly', 'Test sound quality'],
      steps: [
        'Paint paper cups in bright colors',
        'Let paint dry completely',
        'Cut strings of different lengths',
        'Punch holes in the bottom of cups',
        'Thread strings through cup holes',
        'Add decorative beads to strings',
        'Attach cups to wooden hanger',
        'Hang in a location where it can catch the wind'
      ],
      tools: ['Paper cups', 'String', 'Beads', 'Paint', 'Wooden hanger', 'Scissors']
    },
    {
      title: 'Paper Towel Roll Seed Starters',
      description: 'Create biodegradable seed starting tubes using paper towel rolls for your garden. This eco-friendly project provides an affordable way to start seeds while reducing waste. The tubes can be planted directly in the ground, making transplanting easier and less stressful for young plants.',
      materials: ['paper towel rolls', 'scissors', 'potting soil', 'seeds', 'water', 'tray'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Cut rolls in half', 'Make drainage holes', 'Keep moist', 'Plant directly in ground'],
      steps: [
        'Cut paper towel rolls in half',
        'Make small drainage holes in the bottom',
        'Fill with seed starting mix',
        'Plant seeds according to package directions',
        'Water gently and keep moist',
        'Place in a sunny location',
        'Transplant entire tube when ready',
        'Enjoy your eco-friendly garden'
      ],
      tools: ['Paper towel rolls', 'Scissors', 'Seed starting mix', 'Seeds', 'Water', 'Tray']
    },
    {
      title: 'Paper Sheet Origami',
      description: 'Create beautiful origami art using paper sheets to add decorative elements to your home or office. This traditional Japanese art form transforms simple paper into intricate sculptures that can be displayed or given as gifts. Perfect for relaxation and mindfulness while creating beautiful art.',
      materials: ['paper sheets', 'scissors', 'glue', 'display stand', 'ribbon', 'markers'],
      difficulty: 'Medium' as const,
      estimatedTime: '2 hours',
      tips: ['Use square paper', 'Follow instructions carefully', 'Practice simple designs first', 'Display creatively'],
      steps: [
        'Choose appropriate paper for your project',
        'Cut paper into square shapes if needed',
        'Follow origami instructions for your chosen design',
        'Fold carefully and precisely',
        'Add decorative elements if desired',
        'Create multiple pieces for display',
        'Arrange on display stand or hang with ribbon',
        'Enjoy your beautiful origami art'
      ],
      tools: ['Paper sheets', 'Scissors', 'Glue', 'Display stand', 'Ribbon', 'Markers']
    },
    {
      title: 'Paper Bag Luminaries',
      description: 'Create beautiful luminaries using paper bags to add ambient lighting to your outdoor space. This simple project transforms ordinary bags into magical light fixtures that create a warm, inviting atmosphere for evening gatherings or special occasions.',
      materials: ['paper bags', 'candles', 'sand', 'scissors', 'markers', 'ribbon'],
      difficulty: 'Easy' as const,
      estimatedTime: '30 minutes',
      tips: ['Use thick paper bags', 'Add sand for stability', 'Use LED candles for safety', 'Decorate creatively'],
      steps: [
        'Clean and flatten paper bags',
        'Add sand to the bottom for stability',
        'Cut decorative patterns in the sides',
        'Decorate with markers or paint',
        'Place LED candles inside',
        'Arrange in groups for maximum impact',
        'Light candles and enjoy the ambiance',
        'Store carefully when not in use'
      ],
      tools: ['Paper bags', 'LED candles', 'Sand', 'Scissors', 'Markers', 'Ribbon']
    },
    {
      title: 'Paper Mosaic Art',
      description: 'Create stunning mosaic art using colorful paper pieces to add texture and color to your walls. This artistic project allows you to create custom designs, patterns, or abstract art that reflects your personal style. The layered paper creates depth and visual interest.',
      materials: ['colored paper', 'glue', 'scissors', 'backing board', 'frame', 'varnish'],
      difficulty: 'Medium' as const,
      estimatedTime: '3 hours',
      tips: ['Choose contrasting colors', 'Plan your design', 'Use strong glue', 'Seal with varnish'],
      steps: [
        'Collect colored paper in various shades',
        'Plan your mosaic design on paper',
        'Cut paper into small pieces',
        'Arrange pieces on backing board',
        'Glue pieces in place',
        'Let dry completely',
        'Apply clear varnish for protection',
        'Frame and display your artwork'
      ],
      tools: ['Colored paper', 'Strong glue', 'Scissors', 'Backing board', 'Frame', 'Varnish']
    }
  ]
};

export function AIResponses({ user }: AIResponsesProps) {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: `Hello ${user.fullName}! 👋 I'm your AI creative assistant. I can help you discover amazing ways to transform your waste materials into creative projects!\n\nJust describe what waste materials you have (like "I have metal wires and glass bottles" or "I have wooden pallets and plastic containers") and I'll suggest creative projects you can make!`,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [relatedProjects, setRelatedProjects] = useState<Project[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<AISuggestion | null>(null);
  const [showFinalProduct, setShowFinalProduct] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);




  const generateSuggestions = (materials: string[]): AISuggestion[] => {
    const suggestionScores: { suggestion: AISuggestion; score: number }[] = [];
    const usedTitles = new Set<string>();
    
    // Enhanced material detection with keyword matching and scoring
    materials.forEach(material => {
      const lowerMaterial = material.toLowerCase();
      
      // Find matching materials by keywords
      const matchingMaterials = WASTE_MATERIALS.filter(w => 
        w.keywords.some(keyword => lowerMaterial.includes(keyword)) ||
        lowerMaterial.includes(w.name.toLowerCase())
      );
      
      matchingMaterials.forEach(matchedMaterial => {
        const category = matchedMaterial.category;
        
        if (category && SUGGESTION_TEMPLATES[category as keyof typeof SUGGESTION_TEMPLATES]) {
          const categorySuggestions = SUGGESTION_TEMPLATES[category as keyof typeof SUGGESTION_TEMPLATES];
          
          // Score suggestions based on material relevance
          categorySuggestions.forEach(suggestion => {
            if (!usedTitles.has(suggestion.title)) {
              let score = 0;
              
              // Base score for category match
              score += 10;
              
              // Additional score for material name match in suggestion materials
              suggestion.materials.forEach(suggestionMaterial => {
                if (lowerMaterial.includes(suggestionMaterial.toLowerCase()) || 
                    suggestionMaterial.toLowerCase().includes(lowerMaterial)) {
                  score += 5;
                }
              });
              
              // Additional score for keyword match in title or description
              const titleDesc = (suggestion.title + ' ' + suggestion.description).toLowerCase();
              if (titleDesc.includes(lowerMaterial)) {
                score += 3;
              }
              
              // Add difficulty bonus (easier projects get slight preference)
              if (suggestion.difficulty === 'Easy') score += 1;
              else if (suggestion.difficulty === 'Medium') score += 0.5;
              
              suggestionScores.push({ 
                suggestion: addImageToSuggestion({ ...suggestion, id: Date.now().toString() + Math.random() }), 
                score 
              });
              usedTitles.add(suggestion.title);
            }
          });
        }
      });
    });

    // If no specific matches, provide general suggestions from all categories
    if (suggestionScores.length === 0) {
      const generalCategories = ['plastic', 'wood', 'metal', 'glass', 'e-waste', 'cardboard', 'paper'];
      generalCategories.forEach(category => {
        if (SUGGESTION_TEMPLATES[category as keyof typeof SUGGESTION_TEMPLATES]) {
          const suggestions = SUGGESTION_TEMPLATES[category as keyof typeof SUGGESTION_TEMPLATES];
          suggestions.slice(0, 1).forEach(suggestion => {
            if (!usedTitles.has(suggestion.title)) {
              suggestionScores.push({ 
                suggestion: addImageToSuggestion({ ...suggestion, id: Date.now().toString() + Math.random() }), 
                score: 1 
              });
              usedTitles.add(suggestion.title);
            }
          });
        }
      });
    }

    // Sort by score (highest first) and return top 4
    suggestionScores.sort((a, b) => b.score - a.score);
    return suggestionScores.slice(0, 4).map(item => item.suggestion);
  };

  const findRelatedProjects = (materials: string[]): Project[] => {
    const allProjects = storageService.getProjects().filter(p => p.isPublic);
    const related: Project[] = [];
    
    materials.forEach(material => {
      const category = WASTE_MATERIALS.find(w => 
        material.toLowerCase().includes(w.name.toLowerCase())
      )?.category;
      
      if (category) {
        const matchingProjects = allProjects.filter(p => p.materialType === category);
        related.push(...matchingProjects);
      }
    });

    // Remove duplicates and return up to 6 projects
    const uniqueProjects = related.filter((project, index, self) => 
      index === self.findIndex(p => p.id === project.id)
    ).slice(0, 6);

    return uniqueProjects;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI processing
    setTimeout(() => {
      const inputText = inputValue.toLowerCase();
      let detectedMaterials: string[] = [];
      let aiResponse = '';

      // Enhanced material detection from text input
      WASTE_MATERIALS.forEach(material => {
        if (material.keywords.some(keyword => inputText.includes(keyword)) || 
            inputText.includes(material.name.toLowerCase())) {
          detectedMaterials.push(material.name);
        }
      });

      // If no specific materials detected, provide general suggestions based on common keywords
      if (detectedMaterials.length === 0) {
        if (inputText.includes('metal') || inputText.includes('wire') || inputText.includes('steel')) {
          detectedMaterials = ['metal wires', 'metal cans', 'metal sheets'];
        } else if (inputText.includes('wood') || inputText.includes('pallet') || inputText.includes('branch')) {
          detectedMaterials = ['wooden pallets', 'wooden branches', 'wooden planks'];
        } else if (inputText.includes('glass') || inputText.includes('bottle') || inputText.includes('jar')) {
          detectedMaterials = ['glass bottles', 'glass jars', 'glass containers'];
        } else if (inputText.includes('plastic') || inputText.includes('bottle') || inputText.includes('container')) {
          detectedMaterials = ['plastic bottles', 'plastic containers', 'plastic bags'];
        } else if (inputText.includes('electronic') || inputText.includes('phone') || inputText.includes('computer')) {
          detectedMaterials = ['old phones', 'computer parts', 'circuit boards'];
        } else {
          // Provide general suggestions for any waste materials
          detectedMaterials = ['wooden pallets', 'metal wires', 'glass bottles', 'plastic bottles'];
        }
      }

      const suggestions = generateSuggestions(detectedMaterials);
      const projects = findRelatedProjects(detectedMaterials);
      
      setSuggestions(suggestions);
      setRelatedProjects(projects);
      
      if (detectedMaterials.length > 0) {
        aiResponse = `Perfect! I can help you create amazing projects with your waste materials. Here are ${suggestions.length} creative ideas for your ${detectedMaterials.join(', ')}! Choose any suggestion to see the final product and step-by-step instructions. 🎨✨`;
      } else {
        aiResponse = `Great! I have some creative project suggestions for your waste materials. Here are ${suggestions.length} ideas to transform your items into something useful! Choose any suggestion to see the final product and step-by-step instructions. 🎨✨`;
      }

      const aiMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionSelect = (suggestion: AISuggestion) => {
    setSelectedSuggestion(suggestion);
    setShowFinalProduct(true);
  };

  const resetChat = () => {
    setMessages([
      {
        id: '1',
        type: 'ai',
        content: `Hello ${user.fullName}! 👋 I'm your AI creative assistant. I can help you discover amazing ways to transform your waste materials into creative projects!\n\nJust describe what waste materials you have (like "I have metal wires and glass bottles" or "I have wooden pallets and plastic containers") and I'll suggest creative projects you can make!`,
        timestamp: new Date()
      }
    ]);
    setSuggestions([]);
    setRelatedProjects([]);
    setSelectedSuggestion(null);
    setShowFinalProduct(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">AI Creative Assistant</h2>
                <p className="text-green-100 text-sm">Transform waste into wonder</p>
              </div>
            </div>
            <button
              onClick={resetChat}
              className="p-2 text-white hover:bg-green-700 rounded-lg transition-colors"
              title="Start new conversation"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>


        {/* Chat Messages */}
        <div className="h-96 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {message.type === 'ai' && (
                    <Bot className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="whitespace-pre-wrap">{message.content}</div>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-2xl">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-green-600" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && !showFinalProduct && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900">Choose a Creative Project</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionSelect(suggestion)}
                  className="bg-green-50 border border-green-200 rounded-lg p-4 hover:bg-green-100 transition-colors text-left"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-green-900">{suggestion.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      suggestion.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                      suggestion.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {suggestion.difficulty}
                    </span>
                  </div>
                  <p className="text-green-800 text-sm mb-3">{suggestion.description}</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-green-700">
                      <Sparkles className="w-4 h-4" />
                      <span>Time: {suggestion.estimatedTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <ArrowRight className="w-4 h-4" />
                      <span>Click to see final product & instructions</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Final Product Display */}
        {showFinalProduct && selectedSuggestion && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900">Final Product: {selectedSuggestion.title}</h3>
            </div>
            
            <div className="space-y-6">
              {/* Project Description */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">What You'll Create:</h4>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-green-800">{selectedSuggestion.description}</p>
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Step-by-Step Instructions:</h4>
                <div className="space-y-3">
                  {selectedSuggestion.steps.map((step, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                        {index + 1}
                      </div>
                      <p className="text-gray-700 text-sm">{step}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h5 className="font-semibold text-blue-900 mb-2">Tools Needed:</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedSuggestion.tools.map((tool, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowFinalProduct(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Back to Suggestions
              </button>
              <button
                onClick={resetChat}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                Start New Project
              </button>
            </div>
          </div>
        )}

        {/* Related Projects */}
        {relatedProjects.length > 0 && !showFinalProduct && (
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <h3 className="text-lg font-semibold text-gray-900">Inspiring Community Projects</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedProjects.map((project) => (
                <div key={project.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-3">
                    <h4 className="font-semibold text-gray-900 text-sm mb-1">{project.title}</h4>
                    <p className="text-gray-600 text-xs mb-2 line-clamp-2">{project.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="capitalize">{project.materialType}</span>
                      <div className="flex items-center gap-2">
                        <span>❤️ {project.likesCount}</span>
                        <span>👁️ {project.viewsCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe your waste materials (e.g., 'I have metal wires and glass bottles')..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={isTyping}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
