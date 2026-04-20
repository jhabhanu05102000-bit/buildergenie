import { awsDb } from '../../lib/aws-database.js';

// Transform database column names to match API expectations
function transformProduct(product) {
  if (!product) return null;
  
  return {
    ...product,
    image_url: product.image_url,
    category_id: product.category_id,
    subcategory_id: product.subcategory_id,
    vendor_id: product.vendor_id,
    price_type: product.price_type,
    labour_cost: product.labour_cost,
    building_material: product.building_material,
    shipping_cost: product.shipping_cost,
    fixed_cost: product.fixed_cost,
    profit_margin: product.profit_margin,
    // These would come from joins
    category_name: product.category_name,
    category_slug: product.category_slug,
    subcategory_name: product.subcategory_name,
    subcategory_slug: product.subcategory_slug,
  };
}

export async function getAllProducts(vendor_id = null) {
  try {
    let sql = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        sc.name as subcategory_name,
        sc.slug as subcategory_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
    `;
    
    const parameters = [];
    
    if (vendor_id) {
      sql += ` WHERE p.vendor_id = :vendor_id`;
      parameters.push(awsDb.createParameter('vendor_id', vendor_id));
    }
    
    sql += ` ORDER BY p.created_at DESC`;
    
    const products = await awsDb.executeStatement(sql, parameters);
    return products.map(transformProduct);
  } catch (error) {
    console.error("AWS Database error in getAllProducts:", error);
    throw error;
  }
}

export async function getProductById(id) {
  try {
    const sql = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        sc.name as subcategory_name,
        sc.slug as subcategory_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
      WHERE p.id = :id
    `;
    
    const parameters = [awsDb.createParameter('id', id)];
    const results = await awsDb.executeStatement(sql, parameters);
    
    return results.length > 0 ? transformProduct(results[0]) : null;
  } catch (error) {
    console.error("AWS Database error in getProductById:", error);
    throw error;
  }
}

export async function getProductsByCategory(categoryId) {
  try {
    const sql = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        sc.name as subcategory_name,
        sc.slug as subcategory_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
      WHERE p.category_id = :categoryId
      ORDER BY p.created_at DESC
    `;
    
    const parameters = [awsDb.createParameter('categoryId', categoryId)];
    const products = await awsDb.executeStatement(sql, parameters);
    
    return products.map(transformProduct);
  } catch (error) {
    console.error("AWS Database error in getProductsByCategory:", error);
    throw error;
  }
}

export async function getProductsByCategoryAndSubcategory(categoryId, subcategoryId) {
  try {
    const sql = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        sc.name as subcategory_name,
        sc.slug as subcategory_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
      WHERE p.category_id = :categoryId AND p.subcategory_id = :subcategoryId
      ORDER BY p.created_at DESC
    `;
    
    const parameters = [
      awsDb.createParameter('categoryId', categoryId),
      awsDb.createParameter('subcategoryId', subcategoryId)
    ];
    
    const products = await awsDb.executeStatement(sql, parameters);
    return products.map(transformProduct);
  } catch (error) {
    console.error("AWS Database error in getProductsByCategoryAndSubcategory:", error);
    throw error;
  }
}

export async function createProduct(data) {
  try {
    const priceType = data.price_type
      ? data.price_type.toUpperCase().replace(/-/g, "_")
      : "PER_UNIT";

    const status = data.status === false ? "INACTIVE" : "ACTIVE";

    const productData = {
      id: crypto.randomUUID(),
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price,
      price_type: priceType,
      labour_cost: data.labour_cost,
      building_material: data.building_material,
      shipping_cost: data.shipping_cost,
      fixed_cost: data.fixed_cost,
      profit_margin: data.profit_margin,
      discount: data.discount,
      image_url: data.image_url,
      category_id: data.category_id,
      subcategory_id: data.subcategory_id,
      status,
      vendor_id: data.vendor_id,
      created_at: new Date(),
      updated_at: new Date(),
    };

    // First create the product
    const product = await awsDb.create('products', productData);
    
    // Then fetch with relations
    return await getProductById(product.id);
  } catch (error) {
    console.error("AWS Database error in createProduct:", error);
    if (error.message?.includes('duplicate key')) {
      throw new Error(`A product with the slug "${data.slug}" already exists`);
    }
    throw error;
  }
}

export async function updateProduct(id, data) {
  try {
    const updateData = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price,
      price_type: data.price_type || "PER_UNIT",
      labour_cost: data.labour_cost,
      building_material: data.building_material,
      shipping_cost: data.shipping_cost,
      fixed_cost: data.fixed_cost,
      profit_margin: data.profit_margin,
      discount: data.discount,
      image_url: data.image_url,
      category_id: data.category_id,
      subcategory_id: data.subcategory_id,
      status: data.status,
      vendor_id: data.vendor_id,
      updated_at: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => 
      updateData[key] === undefined && delete updateData[key]
    );

    await awsDb.update('products', { id }, updateData);
    
    // Return with relations
    return await getProductById(id);
  } catch (error) {
    console.error("AWS Database error in updateProduct:", error);
    if (error.message?.includes('duplicate key')) {
      throw new Error(`A product with the slug "${data.slug}" already exists`);
    }
    throw error;
  }
}

export async function deleteProduct(id) {
  try {
    // First get the product with relations
    const product = await getProductById(id);
    if (!product) {
      throw new Error("Product not found");
    }
    
    // Delete the product (cascade will handle related records)
    await awsDb.delete('products', { id });
    
    return product;
  } catch (error) {
    console.error("AWS Database error in deleteProduct:", error);
    if (error.message === "Product not found") {
      throw error;
    }
    throw error;
  }
}

// Advanced product queries
export async function getProductsWithReviews(limit = 10) {
  try {
    const sql = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        AVG(r.rating) as average_rating,
        COUNT(r.id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id AND r.status = true
      WHERE p.status = 'ACTIVE'
      GROUP BY p.id, c.name, c.slug
      HAVING COUNT(r.id) > 0
      ORDER BY average_rating DESC, review_count DESC
      LIMIT :limit
    `;
    
    const parameters = [awsDb.createParameter('limit', limit)];
    const products = await awsDb.executeStatement(sql, parameters);
    
    return products.map(product => ({
      ...transformProduct(product),
      average_rating: parseFloat(product.average_rating),
      review_count: parseInt(product.review_count)
    }));
  } catch (error) {
    console.error("AWS Database error in getProductsWithReviews:", error);
    throw error;
  }
}

export async function getProductFeatures(productId) {
  try {
    return await awsDb.findMany('product_features', 
      { product_id: productId, status: true },
      { created_at: 'asc' }
    );
  } catch (error) {
    console.error("AWS Database error in getProductFeatures:", error);
    throw error;
  }
}

export async function getProductSpecifications(productId) {
  try {
    return await awsDb.findMany('product_specifications', 
      { product_id: productId, status: true },
      { created_at: 'asc' }
    );
  } catch (error) {
    console.error("AWS Database error in getProductSpecifications:", error);
    throw error;
  }
}

export async function addProductFeature(productId, feature) {
  try {
    const featureData = {
      id: crypto.randomUUID(),
      product_id: productId,
      feature,
      created_at: new Date(),
      status: true
    };
    
    return await awsDb.create('product_features', featureData);
  } catch (error) {
    console.error("AWS Database error in addProductFeature:", error);
    throw error;
  }
}

export async function addProductSpecification(productId, key, value) {
  try {
    const specData = {
      id: crypto.randomUUID(),
      product_id: productId,
      key,
      value,
      created_at: new Date(),
      status: true
    };
    
    return await awsDb.create('product_specifications', specData);
  } catch (error) {
    console.error("AWS Database error in addProductSpecification:", error);
    throw error;
  }
} 