 function buildSectionsLinks(categories) {
  const map = new Map(); // ID → category
  const roots = [];

  // Step 1: Index everything by ID
  for (const cat of categories) {
    map.set(cat._id, { ...cat, children: [] });
  }

  // Step 2: Assign children to their parents
  for (const cat of categories) {
    if (cat.parent && typeof cat.parent === "object") {
      const parent = map.get(cat.parent._id);
      if (parent) {
        parent.children.push(map.get(cat._id));
      }
    } else {
      // Top-level category (no parent)
      roots.push(map.get(cat._id));
    }
  }

  return roots
    .filter((cat) => cat.children.length > 0) // only keep ones that have subcategories
    .map((section) => ({
      id: section._id,
      title: section.name,
      links: section.children.map((child) => ({
        id: child._id,
        title: child.name,
        link: `/categories/${child.slug}`,
      })),
    }));
}
