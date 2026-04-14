/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Image as ImageIcon, Search, CheckCircle2, AlertCircle, Loader2, X, Apple, Dog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { analyzeImage, type AnalysisResult } from '@/lib/gemini';
import { cn } from '@/lib/utils';

export default function App() {
  const [image, setImage] = useState<{ file: File; preview: string; base64: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    setError(null);
    setResult(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setImage({
        file,
        preview: URL.createObjectURL(file),
        base64,
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileChange(file);
  }, [handleFileChange]);

  const handleAnalyze = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await analyzeImage(image.base64, image.file.type);
      setResult(res);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1a1a1a] font-sans selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Search className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">NatureScan</h1>
          </div>
          <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider">
            Powered by Gemini
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Upload & Preview */}
          <div className="space-y-6">
            <Card className="border-none shadow-xl shadow-black/5 overflow-hidden bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl font-bold">Upload Image</CardTitle>
                <CardDescription>
                  Select a photo to find animals or fruits within it.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!image ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={onDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "group relative border-2 border-dashed border-muted-foreground/20 rounded-2xl p-12 transition-all duration-300 cursor-pointer",
                      "hover:border-primary/50 hover:bg-primary/5",
                      "flex flex-col items-center justify-center text-center gap-4"
                    )}
                  >
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <p className="text-lg font-medium">Click or drag & drop</p>
                      <p className="text-sm text-muted-foreground">PNG, JPG or WEBP (max 10MB)</p>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                      className="hidden"
                      accept="image/*"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden border bg-muted aspect-video flex items-center justify-center group">
                      <img
                        src={image.preview}
                        alt="Preview"
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={reset}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex gap-3">
                      <Button 
                        className="flex-1 h-12 text-lg font-semibold shadow-lg shadow-primary/20"
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Search className="mr-2 h-5 w-5" />
                            Scan Image
                          </>
                        )}
                      </Button>
                      <Button variant="outline" className="h-12 px-6" onClick={reset} disabled={isAnalyzing}>
                        Clear
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {!result && !isAnalyzing ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-3xl opacity-50"
                >
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
                    <ImageIcon className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No results yet</h3>
                  <p className="text-muted-foreground max-w-xs">
                    Upload and scan an image to see what's inside.
                  </p>
                </motion.div>
              ) : isAnalyzing ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-3xl shadow-xl shadow-black/5"
                >
                  <div className="relative w-24 h-24 mb-8">
                    <motion.div
                      className="absolute inset-0 border-4 border-primary/20 rounded-full"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Analyzing Image</h3>
                  <p className="text-muted-foreground animate-pulse">
                    Identifying animals and fruits...
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <Card className="border-none shadow-xl shadow-black/5 bg-white rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5 border-b border-primary/10">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-6 h-6 text-primary" />
                          Analysis Complete
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-8">
                      {/* Summary Description */}
                      <div className="space-y-2">
                        <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Description</p>
                        <p className="text-lg leading-relaxed text-[#444]">
                          {result.description}
                        </p>
                      </div>

                      <Separator />

                      {/* Animals Section */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                              <Dog className="w-5 h-5" />
                            </div>
                            <h4 className="font-bold text-lg">Animals</h4>
                          </div>
                          <Badge variant={result.hasAnimals ? "default" : "secondary"}>
                            {result.animals.length} Found
                          </Badge>
                        </div>
                        
                        {result.hasAnimals ? (
                          <div className="flex flex-wrap gap-2">
                            {result.animals.map((animal, i) => (
                              <motion.div
                                key={animal}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <Badge className="px-4 py-1.5 text-sm bg-orange-500 hover:bg-orange-600 border-none">
                                  {animal}
                                </Badge>
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">No animals detected in this image.</p>
                        )}
                      </div>

                      <Separator />

                      {/* Fruits Section */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                              <Apple className="w-5 h-5" />
                            </div>
                            <h4 className="font-bold text-lg">Fruits</h4>
                          </div>
                          <Badge variant={result.hasFruits ? "default" : "secondary"}>
                            {result.fruits.length} Found
                          </Badge>
                        </div>
                        
                        {result.hasFruits ? (
                          <div className="flex flex-wrap gap-2">
                            {result.fruits.map((fruit, i) => (
                              <motion.div
                                key={fruit}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <Badge className="px-4 py-1.5 text-sm bg-green-500 hover:bg-green-600 border-none">
                                  {fruit}
                                </Badge>
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">No fruits detected in this image.</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t bg-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} NatureScan. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
