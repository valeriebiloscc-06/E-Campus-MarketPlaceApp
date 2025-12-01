export interface Product {
  id: string;
  name: string;
  price: string;
  rating: number;
  image: any;
  category: string;
}

export const PRODUCTS_DATABASE: { [key: string]: Product[] } = {
  'Grade School-Formal Uniforms': [
    { id: '1', name: 'Grade School Formal Uniform Set', price: '₱ 450.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Formal Uniforms' },
    { id: '2', name: 'Grade School Shirt Only', price: '₱ 250.00', rating: 4.3, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Formal Uniforms' },
    { id: '3', name: 'Grade School Pants/Skirt', price: '₱ 350.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Formal Uniforms' },
  ],
  'Grade School-P.E Uniform': [
    { id: '4', name: 'Grade School PE Shirt', price: '₱ 200.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Grade School PE Uniform' },
    { id: '5', name: 'Grade School PE Shorts', price: '₱ 180.00', rating: 4.2, image: require('../../assets/images/logoscclink.png'), category: 'Grade School PE Uniform' },
    { id: '6', name: 'Grade School PE Shoes', price: '₱ 220.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Grade School PE Uniform' },
  ],
  'Grade School-Books': [
    { id: '7', name: 'Mathematics Workbook', price: '₱ 150.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Books' },
    { id: '8', name: 'English Textbook', price: '₱ 180.00', rating: 4.3, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Books' },
    { id: '9', name: 'Science Notebook Set', price: '₱ 120.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Books' },
  ],
  'Grade School-Accessories': [
    { id: '10', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Accessories' },
    { id: '11', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Accessories' },
    { id: '12', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Grade School Accessories' },
  ],
  'Junior High-Uniforms': [
    { id: '13', name: 'Junior High Uniform Set', price: '₱ 500.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Uniforms' },
    { id: '14', name: 'Junior High Shirt Only', price: '₱ 280.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Uniforms' },
    { id: '15', name: 'Junior High Pants/Skirt', price: '₱ 380.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Uniforms' },
  ],
  'Junior High-P.E Uniforms': [
    { id: '16', name: 'Junior High PE Set', price: '₱ 220.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Junior High PE Uniforms' },
    { id: '17', name: 'Junior High PE Shirt', price: '₱ 120.00', rating: 4.3, image: require('../../assets/images/logoscclink.png'), category: 'Junior High PE Uniforms' },
    { id: '18', name: 'Junior High PE Shorts', price: '₱ 150.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Junior High PE Uniforms' },
  ],
  'Junior High-Books': [
    { id: '19', name: 'Mathematics Textbook', price: '₱ 200.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Books' },
    { id: '20', name: 'Science Workbook', price: '₱ 180.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Books' },
    { id: '21', name: 'Filipino Reference', price: '₱ 220.00', rating: 4.3, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Books' },
  ],
  'Junior High-Accessories': [
    { id: '22', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Accessories' },
    { id: '23', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Accessories' },
    { id: '24', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Junior High Accessories' },
  ],
  'Senior High-Uniforms': [
    { id: '25', name: 'Senior High Uniform Set', price: '₱ 550.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Uniforms' },
    { id: '26', name: 'Senior High Shirt Only', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Uniforms' },
    { id: '27', name: 'Senior High Pants/Skirt', price: '₱ 400.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Uniforms' },
  ],
  'Senior High-P.E Uniforms': [
    { id: '28', name: 'Senior High PE Set', price: '₱ 250.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Senior High PE Uniforms' },
    { id: '29', name: 'Senior High PE Shirt', price: '₱ 140.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Senior High PE Uniforms' },
    { id: '30', name: 'Senior High PE Shorts', price: '₱ 160.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Senior High PE Uniforms' },
  ],
  'Senior High-Books': [
    { id: '31', name: 'Advanced Mathematics', price: '₱ 280.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Books' },
    { id: '32', name: 'Physics Workbook', price: '₱ 250.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Books' },
    { id: '33', name: 'History Module', price: '₱ 200.00', rating: 4.3, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Books' },
  ],
  'Senior High-Accessories': [
    { id: '34', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Accessories' },
    { id: '35', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Accessories' },
    { id: '36', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Senior High Accessories' },
  ],
  'Tertiary-BSCS-Department Shirts': [
    { id: '37', name: 'BSCS Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Department Shirts' },
    { id: '38', name: 'BSCS Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Department Shirts' },
    { id: '39', name: 'BSCS Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Department Shirts' },
  ],
  'Tertiary-BSCS-Uniform': [
    { id: '40', name: 'BSCS Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Uniform' },
    { id: '41', name: 'BSCS Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Uniform' },
  ],
  'Tertiary-BSCS-Accessories': [
    { id: '42', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Accessories' },
    { id: '43', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Accessories' },
    { id: '43b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSCS Accessories' },
  ],
  'Tertiary-BSTM-Department Shirts': [
    { id: '44', name: 'BSTM Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Department Shirts' },
    { id: '45', name: 'BSTM Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Department Shirts' },
    { id: '46', name: 'BSTM Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Department Shirts' },
  ],
  'Tertiary-BSTM-Uniform': [
    { id: '47', name: 'BSTM Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Uniform' },
    { id: '48', name: 'BSTM Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Uniform' },
  ],
  'Tertiary-BSTM-Accessories': [
    { id: '49', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Accessories' },
    { id: '50', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Accessories' },
    { id: '50b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSTM Accessories' },
  ],
  'Tertiary-BSHM-Department Shirts': [
    { id: '51', name: 'BSHM Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Department Shirts' },
    { id: '52', name: 'BSHM Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Department Shirts' },
    { id: '53', name: 'BSHM Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Department Shirts' },
  ],
  'Tertiary-BSHM-Uniform': [
    { id: '54', name: 'BSHM Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Uniform' },
    { id: '55', name: 'BSHM Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Uniform' },
  ],
  'Tertiary-BSHM-Accessories': [
    { id: '56', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Accessories' },
    { id: '57', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Accessories' },
    { id: '57b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSHM Accessories' },
  ],
  'Tertiary-BSBA-Department Shirts': [
    { id: '58', name: 'BSBA Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Department Shirts' },
    { id: '59', name: 'BSBA Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Department Shirts' },
    { id: '60', name: 'BSBA Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Department Shirts' },
  ],
  'Tertiary-BSBA-Uniform': [
    { id: '61', name: 'BSBA Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Uniform' },
    { id: '62', name: 'BSBA Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Uniform' },
  ],
  'Tertiary-BSBA-Accessories': [
    { id: '63', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Accessories' },
    { id: '64', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Accessories' },
    { id: '64b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSBA Accessories' },
  ],
  'Tertiary-BSN-Department Shirts': [
    { id: '65', name: 'BSN Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Department Shirts' },
    { id: '66', name: 'BSN Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Department Shirts' },
    { id: '67', name: 'BSN Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Department Shirts' },
  ],
  'Tertiary-BSN-Uniform': [
    { id: '68', name: 'BSN Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Uniform' },
    { id: '69', name: 'BSN Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Uniform' },
  ],
  'Tertiary-BSN-Accessories': [
    { id: '70', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Accessories' },
    { id: '71', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Accessories' },
    { id: '71b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BSN Accessories' },
  ],
  'Tertiary-BS Education-Department Shirts': [
    { id: '72', name: 'BS Education Department Shirt', price: '₱ 300.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Department Shirts' },
    { id: '73', name: 'BS Education Long Sleeve Shirt', price: '₱ 350.00', rating: 4.4, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Department Shirts' },
    { id: '74', name: 'BS Education Polo Shirt', price: '₱ 320.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Department Shirts' },
  ],
  'Tertiary-BS Education-Uniform': [
    { id: '75', name: 'BS Education Uniform', price: '₱ 450.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Uniform' },
    { id: '76', name: 'BS Education Formal Suit', price: '₱ 800.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Uniform' },
  ],
  'Tertiary-BS Education-Accessories': [
    { id: '77', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Accessories' },
    { id: '78', name: 'ID Pins', price: '₱ 35.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Accessories' },
    { id: '78b', name: 'Nameplate', price: '₱ 55.00', rating: 4.7, image: require('../../assets/images/logoscclink.png'), category: 'Tertiary BS Education Accessories' },
  ],
  'School Supplies': [
    { id: '79', name: 'Booklet', price: '₱ 25.00', rating: 4.5, image: require('../../assets/images/logoscclink.png'), category: 'School Supplies' },
    { id: '80', name: 'ID Lace', price: '₱ 45.00', rating: 4.6, image: require('../../assets/images/logoscclink.png'), category: 'School Supplies' },
  ],
};
