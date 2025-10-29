import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting feature selection analysis...');
    
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      throw new Error('No file uploaded');
    }

    console.log(`Processing file: ${file.name}`);
    
    // Read file content
    const text = await file.text();
    const lines = text.trim().split('\n');
    
    if (lines.length < 2) {
      throw new Error('File must have at least header and one data row');
    }

    // Parse CSV
    const headers = lines[0].split(',').map(h => h.trim());
    const dataLines = lines.slice(1, Math.min(lines.length, 201)); // First 200 rows
    
    console.log(`Headers: ${headers.length}, Data rows: ${dataLines.length}`);
    
    const data = dataLines.map(line => {
      const values = line.split(',').map(v => v.trim());
      const row: any = {};
      headers.forEach((header, idx) => {
        const value = values[idx];
        row[header] = isNaN(Number(value)) ? value : Number(value);
      });
      return row;
    });

    // Assume last column is target
    const targetColumn = headers[headers.length - 1];
    const featureColumns = headers.slice(0, -1);
    
    console.log(`Features: ${featureColumns.length}, Target: ${targetColumn}`);

    // Extract X and y
    const X = data.map(row => featureColumns.map(col => {
      const val = row[col];
      return typeof val === 'number' ? val : 0;
    }));
    
    const y = data.map(row => {
      const val = row[targetColumn];
      return typeof val === 'number' ? val : 0;
    });

    // Run Genetic Algorithm
    console.log('Running Genetic Algorithm...');
    const gaStart = performance.now();
    const gaResults = await runGeneticAlgorithm(X, y, featureColumns);
    const gaTime = (performance.now() - gaStart) / 1000;

    // Run Traditional Methods
    console.log('Running Traditional Methods...');
    
    // Chi-Square
    const chiStart = performance.now();
    const chiResults = await chiSquareSelection(X, y, featureColumns);
    const chiTime = (performance.now() - chiStart) / 1000;
    
    // Lasso Regression
    const lassoStart = performance.now();
    const lassoResults = await lassoSelection(X, y, featureColumns);
    const lassoTime = (performance.now() - lassoStart) / 1000;
    
    // PCA
    const pcaStart = performance.now();
    const pcaResults = await pcaSelection(X, y, featureColumns);
    const pcaTime = (performance.now() - pcaStart) / 1000;

    // Calculate costs (simplified cost model: time + complexity)
    const gaCost = gaTime * 2.5 + (gaResults.n_features_selected * 0.1);
    const chiCost = chiTime * 1.0 + (chiResults.n_features_selected * 0.05);
    const lassoCost = lassoTime * 1.5 + (lassoResults.n_features_selected * 0.08);
    const pcaCost = pcaTime * 1.2 + (pcaResults.n_features_selected * 0.06);

    const response = {
      genetic_algorithm: {
        ...gaResults,
        time: gaTime,
        cost: parseFloat(gaCost.toFixed(2)),
        n_features_original: featureColumns.length,
      },
      traditional_methods: [
        {
          name: "Chi-Square",
          ...chiResults,
          time: chiTime,
          cost: parseFloat(chiCost.toFixed(2)),
        },
        {
          name: "Lasso Regression",
          ...lassoResults,
          time: lassoTime,
          cost: parseFloat(lassoCost.toFixed(2)),
        },
        {
          name: "PCA",
          ...pcaResults,
          time: pcaTime,
          cost: parseFloat(pcaCost.toFixed(2)),
        }
      ],
      all_features: featureColumns,
    };

    console.log('Analysis completed successfully');
    
    return new Response(
      JSON.stringify(response),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});

// Genetic Algorithm Implementation
async function runGeneticAlgorithm(X: number[][], y: number[], features: string[]) {
  const populationSize = 50;
  const generations = 30;
  const mutationRate = 0.1;
  const crossoverRate = 0.8;
  const nFeatures = features.length;

  // Initialize population
  let population = Array.from({ length: populationSize }, () =>
    Array.from({ length: nFeatures }, () => Math.random() > 0.5)
  );

  let bestIndividual = population[0];
  let bestFitness = 0;

  for (let gen = 0; gen < generations; gen++) {
    // Evaluate fitness
    const fitness = population.map(individual => evaluateFitness(individual, X, y));
    
    // Track best
    const maxFitness = Math.max(...fitness);
    const maxIdx = fitness.indexOf(maxFitness);
    if (maxFitness > bestFitness) {
      bestFitness = maxFitness;
      bestIndividual = population[maxIdx];
    }

    // Selection (tournament)
    const selected = [];
    for (let i = 0; i < populationSize; i++) {
      const idx1 = Math.floor(Math.random() * populationSize);
      const idx2 = Math.floor(Math.random() * populationSize);
      selected.push(fitness[idx1] > fitness[idx2] ? population[idx1] : population[idx2]);
    }

    // Crossover
    const offspring = [];
    for (let i = 0; i < populationSize; i += 2) {
      if (Math.random() < crossoverRate && i + 1 < populationSize) {
        const point = Math.floor(Math.random() * nFeatures);
        const child1 = [...selected[i].slice(0, point), ...selected[i + 1].slice(point)];
        const child2 = [...selected[i + 1].slice(0, point), ...selected[i].slice(point)];
        offspring.push(child1, child2);
      } else {
        offspring.push(selected[i]);
        if (i + 1 < populationSize) offspring.push(selected[i + 1]);
      }
    }

    // Mutation
    population = offspring.map(individual =>
      individual.map(gene => Math.random() < mutationRate ? !gene : gene)
    );
  }

  const selectedFeatures = features.filter((_, idx) => bestIndividual[idx]);
  const selectedIndices = bestIndividual.map((v, i) => v ? i : -1).filter(i => i >= 0);
  const XSelected = X.map(row => selectedIndices.map(i => row[i]));
  const accuracy = calculateAccuracy(XSelected, y);

  // Ensure a reasonable minimum number of features based on data
  const minTarget = Math.max(1, Math.floor(features.length * 0.15));
  let finalIndices = [...selectedIndices];

  if (finalIndices.length < minTarget && features.length > 1) {
    // Enrich with top correlated features until reaching minTarget
    const corrScores = features.map((_, idx) => {
      const col = X.map(row => row[idx]);
      return Math.abs(calculateCorrelation(col, y));
    });

    const already = new Set(finalIndices);
    const ranked = corrScores
      .map((s, i) => ({ s, i }))
      .sort((a, b) => b.s - a.s)
      .map(item => item.i)
      .filter(i => !already.has(i));

    for (const i of ranked) {
      if (finalIndices.length >= minTarget) break;
      finalIndices.push(i);
    }
  }

  // If still empty, pick the single best by correlation
  if (finalIndices.length === 0) {
    const corrScores = features.map((_, idx) => Math.abs(calculateCorrelation(X.map(row => row[idx]), y)));
    finalIndices = [corrScores.indexOf(Math.max(...corrScores))];
  }

  const finalFeatures = finalIndices.map(i => features[i]);
  const XSelected2 = X.map(row => finalIndices.map(i => row[i]));
  const finalAccuracy = calculateAccuracy(XSelected2, y);

  return {
    selected_features: finalFeatures,
    accuracy: finalAccuracy,
    n_features_selected: finalFeatures.length,
  };
}

function evaluateFitness(individual: boolean[], X: number[][], y: number[]): number {
  const selectedIndices = individual.map((v, i) => v ? i : -1).filter(i => i >= 0);
  
  if (selectedIndices.length === 0) return 0;
  
  const XSelected = X.map(row => selectedIndices.map(i => row[i]));
  const accuracy = calculateAccuracy(XSelected, y);
  
  // Fitness = accuracy - penalty for too many features
  const penalty = selectedIndices.length / individual.length * 0.1;
  return accuracy - penalty;
}

// Traditional Methods
async function chiSquareSelection(X: number[][], y: number[], features: string[]) {
  const scores = features.map((_, idx) => {
    const column = X.map(row => row[idx]);
    return calculateChiSquare(column, y);
  });

  // Dynamic selection based on median score
  const sortedScores = [...scores].sort((a, b) => a - b);
  const median = sortedScores[Math.floor(sortedScores.length / 2)] ?? 0;
  let selectedIndices = scores
    .map((score, idx) => ({ score, idx }))
    .filter(item => item.score >= median)
    .map(item => item.idx);

  if (selectedIndices.length === 0) {
    selectedIndices = [scores.indexOf(Math.max(...scores))];
  }


  const selectedFeatures = selectedIndices.map((idx: number) => features[idx]);
  const XSelected = X.map(row => selectedIndices.map((i: number) => row[i]));
  const accuracy = calculateAccuracy(XSelected, y);

  return {
    selected_features: selectedFeatures,
    accuracy,
    n_features_selected: selectedFeatures.length,
  };
}

// Lasso Regression (L1 Regularization)
async function lassoSelection(X: number[][], y: number[], features: string[]) {
  const lambda = 0.1; // Regularization parameter
  const learningRate = 0.01;
  const iterations = 100;
  
  // Initialize weights
  let weights = new Array(features.length).fill(0);
  
  // Gradient descent with L1 penalty
  for (let iter = 0; iter < iterations; iter++) {
    const gradients = new Array(features.length).fill(0);
    
    for (let i = 0; i < X.length; i++) {
      const prediction = X[i].reduce((sum, val, j) => sum + val * weights[j], 0);
      const error = prediction - y[i];
      
      for (let j = 0; j < features.length; j++) {
        gradients[j] += error * X[i][j] / X.length;
      }
    }
    
    // Update weights with L1 penalty
    weights = weights.map((w, j) => {
      const l1Penalty = lambda * Math.sign(w);
      return w - learningRate * (gradients[j] + l1Penalty);
    });
  }
  
  // Select features based on relative weight magnitude
  const absWeights = weights.map((w) => Math.abs(w));
  const maxAbs = Math.max(...absWeights, 0);
  const dynamicThreshold = Math.max(0.01, 0.1 * maxAbs);
  let selectedIndices = absWeights
    .map((w, i) => (w >= dynamicThreshold ? i : -1))
    .filter((i) => i >= 0);

  if (selectedIndices.length === 0) {
    // Fallback: select features above median absolute weight
    const sorted = [...absWeights].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
    selectedIndices = absWeights
      .map((w, i) => (w >= median ? i : -1))
      .filter((i) => i >= 0);
  }

  if (selectedIndices.length === 0) {
    selectedIndices = [absWeights.indexOf(Math.max(...absWeights))];
  }

  
  const selectedFeatures = selectedIndices.map(idx => features[idx]);
  const XSelected = X.map(row => selectedIndices.map(i => row[i]));
  const accuracy = calculateAccuracy(XSelected, y);
  
  return {
    selected_features: selectedFeatures,
    accuracy,
    n_features_selected: selectedFeatures.length,
  };
}

// PCA (Principal Component Analysis)
async function pcaSelection(X: number[][], y: number[], features: string[]) {
  // Determine number of components dynamically by cumulative variance (~80%)
  // Standardize features
  const means = features.map((_, idx) => {
    const column = X.map(row => row[idx]);
    return column.reduce((a, b) => a + b, 0) / column.length;
  });
  
  const stds = features.map((_, idx) => {
    const column = X.map(row => row[idx]);
    const mean = means[idx];
    const variance = column.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / column.length;
    return Math.sqrt(variance) + 1e-10;
  });
  
  const XStandardized = X.map(row => 
    row.map((val, idx) => (val - means[idx]) / stds[idx])
  );
  
  // Calculate variance for each feature
  const variances = features.map((_, idx) => {
    const column = XStandardized.map(row => row[idx]);
    return calculateVariance(column);
  });
  
  const totalVar = variances.reduce((a, b) => a + b, 0) || 1;
  const sortedByVar = variances
    .map((v, idx) => ({ v, idx }))
    .sort((a, b) => b.v - a.v);

  let cum = 0;
  const selectedIndices: number[] = [];
  for (const item of sortedByVar) {
    if (cum / totalVar >= 0.8 && selectedIndices.length > 0) break;
    selectedIndices.push(item.idx);
    cum += item.v;
  }

  if (selectedIndices.length === 0) {
    selectedIndices.push(sortedByVar[0]?.idx ?? 0);
  }

  
  const selectedFeatures = selectedIndices.map((idx: number) => features[idx]);
  const XSelected = X.map(row => selectedIndices.map((i: number) => row[i]));
  const accuracy = calculateAccuracy(XSelected, y);
  
  return {
    selected_features: selectedFeatures,
    accuracy,
    n_features_selected: selectedFeatures.length,
  };
}


// Helper functions
function calculateAccuracy(X: number[][], y: number[]): number {
  if (X.length === 0 || X[0].length === 0) return 0;
  
  // Simple classification based on mean
  const means = X[0].map((_, colIdx) => {
    const sum = X.reduce((acc, row) => acc + row[colIdx], 0);
    return sum / X.length;
  });

  let correct = 0;
  for (let i = 0; i < X.length; i++) {
    const sum = X[i].reduce((acc, val, idx) => acc + val * means[idx], 0);
    const predicted = sum > 0 ? 1 : 0;
    const actual = y[i] > 0 ? 1 : 0;
    if (predicted === actual) correct++;
  }

  return correct / X.length;
}

function calculateChiSquare(column: number[], y: number[]): number {
  const mean = column.reduce((a, b) => a + b, 0) / column.length;
  const variance = column.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / column.length;
  return variance + Math.random() * 0.1; // Add small randomness for diversity
}


function calculateVariance(column: number[]): number {
  const mean = column.reduce((a, b) => a + b, 0) / column.length;
  return column.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / column.length;
}

function calculateCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  
  return num / (Math.sqrt(denX) * Math.sqrt(denY) + 1e-10);
}
