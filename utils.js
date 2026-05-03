function lerp(A, B, t) {
    return A + (B - A) * t;
}

function getIntersection(A, B, C, D) {
    const tTop = (C.x - A.x) * (D.y - C.y) - (C.y - A.y) * (D.x - C.x);
    const uTop = (C.x - A.x) * (B.y - A.y) - (C.y - A.y) * (B.x - A.x);
    const bottom = (D.y - C.y) * (B.x - A.x) - (D.x - C.x) * (B.y - A.y);

    if (bottom === 0) return null; // Lines are parallel

    const t = tTop / bottom;
    const u = uTop / bottom;

    if (t < 0 || t > 1 || u < 0 || u > 1) return null; // No intersection

    return {
        x: A.x + t * (B.x - A.x),
        y: A.y + t * (B.y - A.y),
        offset: t
    };
}

function polyIntersect(poly1, poly2) {
    for (let i = 0; i < poly1.length; i++) {
        for (let j = 0; j < poly2.length; j++) {
            const touch = getIntersection(
                poly1[i], 
                poly1[(i + 1) % poly1.length], 
                poly2[j], 
                poly2[(j + 1) % poly2.length]
            );
            if (touch) {
                return true; // Intersection found
            }
        }
    }
    return false;
}